const fs = require("fs");
const path = require("path");
const target = path.join(__dirname, "..", ".env");
const example = path.join(__dirname, "..", ".env.example");
if (fs.existsSync(target)) {
  console.log(".env already exists. Keeping your current configuration.");
} else {
  fs.copyFileSync(example, target);
  console.log("Created .env from .env.example. Open .env and confirm MONGODB_URI and JWT_SECRET.");
}
