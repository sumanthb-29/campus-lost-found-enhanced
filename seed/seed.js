require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../src/models/User");
const Item = require("../src/models/Item");

const samples = [
  ["Black water bottle", "Accessories", "Matte black bottle with a silver cap", "Central Library", "lost", 5, "black-water-bottle"],
  ["Scientific calculator", "Electronics", "Casio calculator with initials written on the back", "Block B, Room 204", "found", 4, "scientific-calculator"],
  ["Blue notebook", "Books", "Blue ruled notebook with Web Technology notes", "Cafeteria", "lost", 3, "blue-notebook"],
  ["Student ID card", "ID Cards", "Sai University student identity card; owner can verify the photo", "Main Auditorium", "found", 2, "student-id-card"],
  ["Wireless earbuds case", "Electronics", "White charging case, no earbuds inside", "Sports Complex", "lost", 1, "wireless-earbuds"],
  ["Grey hoodie", "Clothing", "Grey hoodie left on a chair", "Library Entrance", "found", 6, "grey-hoodie"],
  ["House keys", "Keys", "Two keys on a small blue keychain", "Parking Area", "lost", 7, "house-keys"],
  ["USB drive", "Electronics", "Black 32GB USB flash drive", "Computer Lab 1", "found", 8, "usb-drive"],
  ["Brown wallet", "Accessories", "Slim brown wallet; claimant should identify contents", "Food Court", "lost", 9, "brown-wallet"],
  ["Programming textbook", "Books", "Introduction to Programming textbook", "Academic Block A", "found", 10, "programming-textbook"]
];

(async () => {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is missing. Create .env first using npm run setup:env.");
  await mongoose.connect(process.env.MONGODB_URI);
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@saiuniversity.edu").toLowerCase();
  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    admin = await User.create({
      name: "Portal Administrator", email: adminEmail,
      password: await bcrypt.hash(process.env.ADMIN_PASSWORD || "ChangeMe123!", 12), role: "admin"
    });
  }
  let demo = await User.findOne({ email: "student@saiuniversity.edu" });
  if (!demo) demo = await User.create({
    name: "Demo Student", email: "student@saiuniversity.edu",
    password: await bcrypt.hash("Student123!", 12), role: "user"
  });

  const existingTitles = new Set((await Item.find({}, { title: 1 })).map(item => item.title.toLowerCase()));
  const missing = samples.filter(row => !existingTitles.has(row[0].toLowerCase()));
  if (missing.length) {
    await Item.insertMany(missing.map(row => ({
      title: row[0], category: row[1], description: row[2], location: row[3], listingType: row[4],
      itemDate: new Date(Date.now() - row[5] * 86400000),
      imageUrl: `/assets/items/${row[6]}.jpg`, owner: demo._id
    })));
  }
  console.log(`Seed complete. Added ${missing.length} sample item(s). Total items: ${await Item.countDocuments()}.`);
  console.log(`Admin account: ${admin.email} (password is the ADMIN_PASSWORD in .env)`);
  console.log("Demo student: student@saiuniversity.edu / Student123!");
  await mongoose.disconnect();
})().catch(async error => {
  console.error("Seed failed:", error.message);
  try { await mongoose.disconnect(); } catch {}
  process.exit(1);
});
