import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const brandDir = path.join(repoRoot, "client", "public", "brand");

// Approved palette (design specification sections 2.1 and 2.5).
const APPROVED = {
  forest: "#123b35",
  emerald: "#15966b",
  emeraldText: "#0e7a57",
  navy: "#172b4d",
  darkEmerald: "#3dd6a0",
};

const forbidden = [
  [/<image\b/i, "embedded raster <image> element"],
  [/data:image\//i, "embedded image data URI"],
  [/base64/i, "base64-encoded data"],
  [/<filter\b/i, "SVG filter element"],
  [/\bfilter\s*=/i, "filter attribute"],
  [/drop-shadow|box-shadow/i, "shadow effect"],
  [/<script\b/i, "script element"],
  [/<foreignObject\b/i, "foreignObject element"],
];

const warnings = [
  [
    /<text\b/i,
    "text element: convert the wordmark to outlines so it does not depend on installed fonts",
  ],
  [
    /<rect\b[^>]*width\s*=\s*["']100%["']/i,
    "full-size rect: confirm the background is transparent",
  ],
];

const assets = [
  {
    file: "nexora_logo_light.svg",
    colorRules: [
      { label: "navy wordmark color", anyOf: [APPROVED.navy] },
      { label: "emerald mark color", anyOf: [APPROVED.emerald, APPROVED.emeraldText] },
    ],
  },
  {
    file: "nexora_logo_dark.svg",
    colorRules: [{ label: "dark-mode emerald (ADR-17)", anyOf: [APPROVED.darkEmerald] }],
  },
  {
    file: "nexora_icon.svg",
    colorRules: [
      {
        label: "approved brand color",
        anyOf: [APPROVED.emerald, APPROVED.darkEmerald, APPROVED.forest, APPROVED.navy],
      },
    ],
  },
];

let failures = 0;

function report(ok, message) {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"}  ${message}`);
}

for (const asset of assets) {
  console.log(`\n${asset.file}`);
  const filePath = path.join(brandDir, asset.file);

  if (!existsSync(filePath)) {
    report(false, `file exists at client/public/brand/${asset.file}`);
    continue;
  }

  const svg = readFileSync(filePath, "utf8");
  const lower = svg.toLowerCase();

  report(/<svg\b/i.test(svg), "root <svg> element present");
  report(/<svg\b[^>]*\bviewBox=/i.test(svg), "viewBox defined");

  for (const [pattern, message] of forbidden) {
    report(!pattern.test(svg), `no ${message}`);
  }

  for (const rule of asset.colorRules) {
    const found = rule.anyOf.some((hex) => lower.includes(hex));
    report(found, `uses approved ${rule.label} (${rule.anyOf.join(" or ")})`);
  }

  for (const [pattern, message] of warnings) {
    if (pattern.test(svg)) console.log(`WARN  ${message}`);
  }
}

console.log("");
if (failures > 0) {
  console.log(
    `${failures} check(s) failed. Send the output so the palette or structure can be reviewed.`,
  );
  process.exitCode = 1;
} else {
  console.log("All brand asset checks passed.");
}
