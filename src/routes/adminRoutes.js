const router = require("express").Router();
const { protect, adminOnly } = require("../middleware/auth");
const Item = require("../models/Item");
const User = require("../models/User");
const Claim = require("../models/Claim");
router.use(protect, adminOnly);
router.get("/stats", async (_req, res) => {
  const [users, items, claims, lost, found, pendingClaims, returned] = await Promise.all([
    User.countDocuments(), Item.countDocuments(), Claim.countDocuments(),
    Item.countDocuments({ listingType: "lost" }), Item.countDocuments({ listingType: "found" }),
    Claim.countDocuments({ status: "pending" }), Item.countDocuments({ status: "returned" })
  ]);
  res.json({ users, items, claims, lost, found, pendingClaims, returned });
});
router.get("/items", async (_req, res) => {
  const items = await Item.find().populate("owner", "name email").sort({ createdAt: -1 }).limit(200);
  res.json({ items });
});
module.exports = router;
