const router = require("express").Router();
const Item = require("../models/Item");
const Claim = require("../models/Claim");
const { protect, adminOnly } = require("../middleware/auth");
const upload = require("../middleware/upload");

const escapeRegex = value => String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const categories = ["Electronics", "Books", "Clothing", "Accessories", "ID Cards", "Keys", "Other"];

router.get("/", async (req, res) => {
  const { q = "", category = "", location = "", type = "", sort = "newest" } = req.query;
  const filter = {};
  if (category) filter.category = category;
  if (location) filter.location = { $regex: escapeRegex(String(location).slice(0, 80)), $options: "i" };
  if (type) {
    if (!["lost", "found"].includes(type)) return res.status(400).json({ message: "Type must be lost or found" });
    filter.listingType = type;
  }
  if (q) {
    const term = escapeRegex(String(q).slice(0, 80));
    filter.$or = ["title", "description", "location"].map(k => ({ [k]: { $regex: term, $options: "i" } }));
  }
  const order = sort === "oldest" ? 1 : -1;
  const items = await Item.find(filter).populate("owner", "name").sort({ itemDate: order, createdAt: -1 }).limit(100);
  res.json({ count: items.length, items });
});

router.get("/mine", protect, async (req, res) => {
  const items = await Item.find({ owner: req.user._id }).sort({ createdAt: -1 });
  res.json({ items });
});

router.get("/:id", async (req, res) => {
  const item = await Item.findById(req.params.id).populate("owner", "name");
  if (!item) return res.status(404).json({ message: "Item not found" });
  res.json({ item });
});

router.post("/", protect, upload.single("image"), async (req, res) => {
  const { title, category, description, location, itemDate, listingType } = req.body || {};
  if (!title?.trim() || !category || !description?.trim() || !location?.trim() || !itemDate || !["lost", "found"].includes(listingType)) {
    return res.status(400).json({ message: "Complete all required item fields" });
  }
  if (!categories.includes(category)) return res.status(400).json({ message: "Choose a valid item category" });
  if (Number.isNaN(Date.parse(itemDate))) return res.status(400).json({ message: "Enter a valid item date" });
  const item = await Item.create({
    title: title.trim(), category, description: description.trim(), location: location.trim(),
    itemDate, listingType, owner: req.user._id,
    imageUrl: req.file ? `/uploads/${req.file.filename}` : ""
  });
  const duplicates = await Item.find({
    _id: { $ne: item._id }, listingType, status: "open",
    title: { $regex: `^${escapeRegex(title.trim())}$`, $options: "i" }
  }).limit(5).populate("owner", "name");
  res.status(201).json({ item, possibleDuplicates: duplicates });
});

router.patch("/:id", protect, async (req, res) => {
  req.body = req.body || {};
  const item = await Item.findById(req.params.id);
  if (!item) return res.status(404).json({ message: "Item not found" });
  const isAdmin = req.user.role === "admin";
  if (String(item.owner) !== String(req.user._id) && !isAdmin) return res.status(403).json({ message: "Not allowed to edit this item" });
  const allowed = ["title", "category", "description", "location", "itemDate"];
  allowed.forEach(k => { if (req.body[k] !== undefined) item[k] = req.body[k]; });
  if (req.body.status !== undefined) {
    const allowedStatuses = isAdmin ? ["open", "claimed", "returned", "closed"] : ["open", "closed"];
    if (!allowedStatuses.includes(req.body.status)) return res.status(403).json({ message: "Only an administrator can set this item status" });
    item.status = req.body.status;
  }
  await item.save();
  res.json({ item });
});

router.delete("/:id", protect, async (req, res) => {
  const item = await Item.findById(req.params.id);
  if (!item) return res.status(404).json({ message: "Item not found" });
  if (String(item.owner) !== String(req.user._id) && req.user.role !== "admin") return res.status(403).json({ message: "Not allowed to delete this item" });
  await Claim.deleteMany({ item: item._id });
  await item.deleteOne();
  res.json({ message: "Item deleted" });
});

router.patch("/:id/status", protect, adminOnly, async (req, res) => {
  req.body = req.body || {};
  if (!["open", "claimed", "returned", "closed"].includes(req.body.status)) return res.status(400).json({ message: "Invalid status" });
  const item = await Item.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true });
  if (!item) return res.status(404).json({ message: "Item not found" });
  res.json({ item });
});

module.exports = router;
