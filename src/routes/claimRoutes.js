const router = require("express").Router();
const Claim = require("../models/Claim");
const Item = require("../models/Item");
const { protect, adminOnly } = require("../middleware/auth");

router.post("/", protect, async (req, res) => {
  const { itemId, message, proof } = req.body || {};
  if (!itemId || !message?.trim()) return res.status(400).json({ message: "Item and claim message are required" });
  if (message.trim().length > 1000) return res.status(400).json({ message: "Claim message must be 1000 characters or fewer" });
  const item = await Item.findById(itemId);
  if (!item) return res.status(404).json({ message: "Item not found" });
  if (item.listingType !== "found") return res.status(400).json({ message: "Claims can only be submitted for found items" });
  if (item.status !== "open") return res.status(409).json({ message: "This item is no longer open for claims" });
  if (String(item.owner) === String(req.user._id)) return res.status(400).json({ message: "You cannot claim your own listing" });
  try {
    const claim = await Claim.create({ item: itemId, claimant: req.user._id, message: message.trim(), proof: String(proof || "").slice(0, 500) });
    res.status(201).json({ claim });
  } catch (e) {
    if (e.code === 11000) return res.status(409).json({ message: "You have already submitted a claim for this item" });
    throw e;
  }
});

router.get("/mine", protect, async (req, res) => {
  const claims = await Claim.find({ claimant: req.user._id }).populate("item").sort({ createdAt: -1 });
  res.json({ claims });
});

router.get("/", protect, adminOnly, async (_req, res) => {
  const claims = await Claim.find().populate("item").populate("claimant", "name email").sort({ createdAt: -1 });
  res.json({ claims });
});

router.patch("/:id", protect, adminOnly, async (req, res) => {
  const { status } = req.body || {};
  if (!["approved", "rejected"].includes(status)) return res.status(400).json({ message: "Status must be approved or rejected" });
  const claim = await Claim.findById(req.params.id).populate("item");
  if (!claim) return res.status(404).json({ message: "Claim not found" });
  if (claim.status !== "pending") return res.status(409).json({ message: "This claim has already been reviewed" });
  if (status === "approved") {
    const item = await Item.findById(claim.item._id);
    if (!item || item.status !== "open") return res.status(409).json({ message: "The item is no longer open for claims" });
    item.status = "claimed";
    await item.save();
    await Claim.updateMany({ item: item._id, _id: { $ne: claim._id }, status: "pending" }, { status: "rejected" });
  }
  claim.status = status;
  await claim.save();
  res.json({ claim });
});

module.exports = router;
