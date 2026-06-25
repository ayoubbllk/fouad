// Ensures .next directory exists before next dev starts.
const fs = require("fs");
const path = require("path");

fs.mkdirSync(path.join(process.cwd(), ".next"), { recursive: true });
