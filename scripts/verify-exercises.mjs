// Vérificateur d'exercices (F6) — lecture seule, ne corrige rien.
// Évalue, avec mathjs, les exercices qui déclarent une expression de solution
// (champ facultatif `solutionExpr`) et la compare à `answer.value`. Liste les écarts.
// Usage : node scripts/verify-exercises.mjs
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, basename, extname } from "node:path";
import { fileURLToPath } from "node:url";
import YAML from "yaml";

const ROOT = fileURLToPath(
  new URL("../src/content/exercises", import.meta.url),
);
const LANGS = ["fr"];

const errors = [];
let checked = 0;
let withExpr = 0;

function list(dir, ext) {
  return existsSync(dir)
    ? readdirSync(dir).filter((f) => extname(f) === ext)
    : [];
}
const readYaml = (p) => YAML.parse(readFileSync(p, "utf8")) ?? {};

const exercises = new Map();
for (const f of list(ROOT, ".yaml")) {
  const id = basename(f, ".yaml");
  exercises.set(id, readYaml(join(ROOT, f)));
}

async function main() {
  // mathjs est chargé dynamiquement (pas d'impact sur le build statique).
  const mathjs = await import("mathjs");
  const { evaluate } = mathjs;

  for (const [id, d] of [...exercises.entries()].sort()) {
    if (d.kind !== "numeric") continue;
    if (typeof d.answer?.value !== "number") continue;
    if (!d.solutionExpr) continue;

    withExpr++;
    checked++;
    let value;
    try {
      value = evaluate(d.solutionExpr);
    } catch (err) {
      errors.push(
        `exercises/${id}: solutionExpr « ${d.solutionExpr} » non évaluable (${err.message})`,
      );
      continue;
    }
    const num = Number(value);
    if (!Number.isFinite(num)) {
      errors.push(
        `exercises/${id}: solutionExpr « ${d.solutionExpr} » n'évalue pas à un nombre fini (${String(value)})`,
      );
      continue;
    }
    const tolerance = Math.max(0, d.answer.tolerance ?? 0);
    const within = Math.abs(num - d.answer.value) <= tolerance;
    if (!within) {
      errors.push(
        `exercises/${id}: solutionExpr « ${d.solutionExpr} » = ${num} ≠ answer.value ${d.answer.value} (tolérance ±${tolerance}, écart ${Math.abs(num - d.answer.value)})`,
      );
    }
  }

  console.log(
    `${exercises.size} exercices lus, ${withExpr} avec solutionExpr évaluée.`,
  );
  for (const e of errors) console.error(`✖  ${e}`);
  console.log(`\n${errors.length} écart(s).`);
  process.exit(errors.length ? 1 : 0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
