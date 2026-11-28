require("dotenv").config({ path: require("path").join(__dirname, ".env") });
require("express-async-errors");
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const path = require("path");
const rateLimit = require("express-rate-limit");
const multer = require("multer");

const authRoutes = require("./src/routes/authRoutes");
const itemRoutes = require("./src/routes/itemRoutes");
const claimRoutes = require("./src/routes/claimRoutes");
const adminRoutes = require("./src/routes/adminRoutes");

const app = express();
app.disable("x-powered-by");
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(morgan("dev"));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use(express.static(path.join(__dirname, "public")));

app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: "draft-7", legacyHeaders: false }));
app.get("/api/health", (_req, res) => res.json({ status: "ok", app: "Campus Lost and Found Portal" }));
app.use("/api/auth", authRoutes);
app.use("/api/items", itemRoutes);
app.use("/api/claims", claimRoutes);
app.use("/api/admin", adminRoutes);

app.use((req, res) => {
  if (req.path.startsWith("/api/")) return res.status(404).json({ message: "API route not found" });
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.use((err, _req, res, _next) => {
  console.error(err);
  if (res.headersSent) return;
  if (err instanceof multer.MulterError) {
    const status = err.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    return res.status(status).json({ message: err.code === "LIMIT_FILE_SIZE" ? "Image must be 3 MB or smaller" : err.message });
  }
  if (err.name === "ValidationError") return res.status(400).json({ message: err.message });
  if (err.name === "CastError") return res.status(400).json({ message: "Invalid resource ID or field value" });
  if (err.code === 11000) return res.status(409).json({ message: "A record with this value already exists" });
  const status = Number.isInteger(err.status) ? err.status : 500;
  res.status(status).json({ message: status === 500 && process.env.NODE_ENV === "production" ? "Internal server error" : (err.message || "Server error") });
});

const PORT = Number(process.env.PORT) || 5000;
if (!process.env.MONGODB_URI) {
  console.error("CONFIGURATION ERROR: MONGODB_URI is missing. Run `npm run setup:env`, open .env, and set MONGODB_URI.");
  process.exit(1);
}
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 24) {
  console.error("CONFIGURATION ERROR: Set JWT_SECRET in .env to a random value at least 24 characters long.");
  process.exit(1);
}

mongoose.connect(process.env.MONGODB_URI)
  .then(() => app.listen(PORT, () => console.log(`MongoDB connected. Server running at http://localhost:${PORT}`)))
  .catch(err => { console.error("MongoDB connection failed:", err.message); process.exit(1); });
