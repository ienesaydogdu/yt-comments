const fs = require("node:fs");

function formatLock(lock) {
  const { packages, ...header } = lock;
  const fields = Object.entries(header).map(([key, value]) =>
    `  ${JSON.stringify(key)}: ${JSON.stringify(value)},`);
  const records = Object.entries(packages).map(([key, value]) =>
    `    ${JSON.stringify(key)}: ${JSON.stringify(value)}`);
  return ["{", ...fields, '  "packages": {', records.join(",\n"), "  }", "}", ""].join("\n");
}

const lock = JSON.parse(fs.readFileSync("package-lock.json", "utf8"));
fs.writeFileSync("package-lock.json", formatLock(lock));
