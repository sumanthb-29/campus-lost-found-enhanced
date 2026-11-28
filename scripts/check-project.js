const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const root = path.join(__dirname, "..");
const required = [
  "server.js", "package.json", ".env.example", "public/index.html", "public/styles.css", "public/app.js",
  "src/models/User.js", "src/models/Item.js", "src/models/Claim.js",
  "src/routes/authRoutes.js", "src/routes/itemRoutes.js", "src/routes/claimRoutes.js", "src/routes/adminRoutes.js",
  "postman/Campus-Lost-and-Found.postman_collection.json", "assignment/Original_Sai_University_Project_Brief.pdf",
  "docs/REQUIREMENTS-COMPLIANCE.md", "docs/PROJECT-REPORT-DRAFT.md"
];
let failed = false;
for (const file of required) {
  if (!fs.existsSync(path.join(root, file))) { console.error("MISSING:", file); failed = true; }
}
const collectionPath = path.join(root, "postman/Campus-Lost-and-Found.postman_collection.json");
try {
  const collection = JSON.parse(fs.readFileSync(collectionPath, "utf8"));
  console.log(`Postman collection: ${collection.item.length} requests`);
  if (collection.item.length < 8) { console.error("Postman collection must contain at least 8 requests"); failed = true; }
} catch (error) { console.error("Invalid Postman JSON:", error.message); failed = true; }
const packageJson = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
if (packageJson.scripts.dev !== "node server.js") { console.error("Default dev script should run node server.js (nodemon is optional)"); failed = true; }
const jsFiles = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory() && !["node_modules", ".git"].includes(entry.name)) walk(full);
    else if (entry.isFile() && full.endsWith(".js")) jsFiles.push(full);
  }
}
walk(root);
for (const file of jsFiles) {
  const result = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
  if (result.status !== 0) { console.error("Syntax error:", path.relative(root, file), result.stderr); failed = true; }
}
if (failed) process.exit(1);
console.log(`Static project check passed: ${required.length} required files and ${jsFiles.length} JavaScript files checked.`);
console.log("This check does not connect to MongoDB, launch a browser, or run Postman tests.");
