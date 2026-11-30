import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = process.argv[2] ?? "web/src";
const dry = process.argv.includes("--dry");

const SLATE = {
  "100": () => "ink",
  "200": () => "ink",
  "300": () => "soft",
  "400": () => "muted",
  "500": () => "faint",
  "600": () => "line-strong",
  "700": (u) => (u === "bg" ? "sunken" : "line"),
  "800": () => "surface",
  "900": () => "paper",
};

const OTHER = {
  "indigo-500": () => "ember",
  "indigo-400": () => "ember",
  "indigo-300": () => "ember-text",
  "indigo-200": (u, variants) => (u === "text" && variants.includes("hover:") ? "ember-strong" : "ember-text"),
  "indigo-100": () => "ember-ink",
  "amber-500": () => "warn",
  "amber-400": () => "warn",
  "amber-300": () => "warn-text",
  "amber-200": () => "warn-text",
  "red-600": () => "bad",
  "red-300": () => "bad-text",
  "emerald-600": () => "ok",
  "emerald-500": () => "ok",
  "emerald-300": () => "ok-text",
  "emerald-200": () => "ok-text",
};

const UTILS = "bg|text|ring|border|divide|placeholder|from|to|via|decoration|outline|fill|stroke|shadow";
const TOKEN = new RegExp(`^(${UTILS})-(slate|indigo|amber|red|emerald)-(\\d{2,3})(?:/(\\d{1,3}))?$`);
const SOLID_BG = /(?<![\w:/-])bg-(?:indigo-500|red-600|emerald-600|ember|bad|ok|black\/60)(?![\w/-])/;

const unmapped = new Map();
let changedTokens = 0;

function convertToken(token, solid) {
  const cut = token.lastIndexOf(":");
  const variants = cut === -1 ? "" : token.slice(0, cut + 1);
  const base = cut === -1 ? token : token.slice(cut + 1);

  if (base === "text-white" && !solid) {
    changedTokens++;
    return `${variants}text-ink`;
  }

  const m = TOKEN.exec(base);
  if (!m) return token;
  const [, util, color, shade, alpha] = m;

  let name = null;
  if (color === "slate") name = SLATE[shade]?.(util);
  else name = OTHER[`${color}-${shade}`]?.(util, variants);

  if (!name) {
    unmapped.set(token, (unmapped.get(token) ?? 0) + 1);
    return token;
  }
  changedTokens++;
  return `${variants}${util}-${name}${alpha ? `/${alpha}` : ""}`;
}

function convertLiteral(text, solidHint = false) {
  if (!/(slate|indigo|amber|red|emerald)-\d|text-white/.test(text)) return text;

  let solid = solidHint || SOLID_BG.test(text);
  let work = text;
  if (/\bbg-slate-900\/80\b/.test(work)) {
    work = work.replace(/\bbg-slate-900\/80\b/g, "bg-black/60").replace(/\bhover:bg-slate-900\b/g, "hover:bg-black/75");
    solid = true;
  }
  return work
    .split(/(\s+)/)
    .map((part) => (/^\s+$/.test(part) || part === "" ? part : convertToken(part, solid)))
    .join("");
}

function convertSource(source) {
  let out = source.replace(/"[^"\n]*"/g, (lit) => `"${convertLiteral(lit.slice(1, -1))}"`);

  out = out.replace(/`[^`]*`/g, (tpl) => {
    const solidHint = SOLID_BG.test(tpl);
    let result = "";
    let i = 1;
    let buf = "";
    while (i < tpl.length - 1) {
      if (tpl[i] === "$" && tpl[i + 1] === "{") {
        result += convertLiteral(buf, solidHint);
        buf = "";
        let depth = 1;
        let j = i + 2;
        while (j < tpl.length - 1 && depth > 0) {
          if (tpl[j] === "{") depth++;
          if (tpl[j] === "}") depth--;
          j++;
        }
        result += tpl.slice(i, j);
        i = j;
      } else {
        buf += tpl[i];
        i++;
      }
    }
    result += convertLiteral(buf, solidHint);
    return "`" + result + "`";
  });
  return out;
}

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : full.endsWith(".tsx") ? [full] : [];
  });
}

let filesChanged = 0;
for (const file of walk(root)) {
  const before = readFileSync(file, "utf8");
  const after = convertSource(before);
  if (after !== before) {
    filesChanged++;
    if (!dry) writeFileSync(file, after);
    console.log(`${dry ? "would change" : "changed"}: ${file}`);
  }
}

console.log(`\n${changedTokens} class names converted in ${filesChanged} files${dry ? " (dry run, nothing written)" : ""}.`);
if (unmapped.size > 0) {
  console.log("\nLeft as they were (no brand equivalent yet):");
  for (const [t, n] of unmapped) console.log(`  ${t} (x${n})`);
} else {
  console.log("Nothing was left unmapped.");
}
