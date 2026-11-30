import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = "web/src/locales";

function flat(obj, prefix = "") {
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== null && typeof v === "object") Object.assign(out, flat(v, `${prefix}${k}.`));
    else out[`${prefix}${k}`] = String(v);
  }
  return out;
}

const marks = (s) => (s.match(/\{\{\w+\}\}/g) ?? []).sort().join(",");
const tags = (s) => (s.match(/<\/?\w+>/g) ?? []).sort().join(",");

const langs = readdirSync(root).filter((d) => d !== "en");
let problems = 0;

for (const file of readdirSync(join(root, "en"))) {
  const base = flat(JSON.parse(readFileSync(join(root, "en", file), "utf8")));

  for (const lang of langs) {
    let data;
    try {
      data = flat(JSON.parse(readFileSync(join(root, lang, file), "utf8")));
    } catch {
      console.log(`${lang}/${file}: missing or invalid file`);
      problems++;
      continue;
    }

    for (const key of Object.keys(base)) {
      if (!(key in data)) {
        console.log(`${lang}/${file}: missing ${key}`);
        problems++;
      } else if (marks(base[key]) !== marks(data[key]) || tags(base[key]) !== tags(data[key])) {
        console.log(`${lang}/${file}: placeholders differ in ${key}`);
        problems++;
      }
    }
    for (const key of Object.keys(data)) {
      if (!(key in base)) {
        console.log(`${lang}/${file}: extra ${key}`);
        problems++;
      }
    }
  }
}

console.log(problems === 0 ? "All languages match English." : `${problems} problem(s) found.`);