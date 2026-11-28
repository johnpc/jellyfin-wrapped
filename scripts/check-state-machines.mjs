#!/usr/bin/env node
// Gate: docs/state-machines.md is live. Every owner/tests path it cites exists,
// every `explicit` row's owner carries a `@stateMachine('<row>')` marker, every
// marker in src/ has a row, and no `useState<boolean>` pair hides a machine:
// a file with three or more useState calls must be cited by the catalog.
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const doc = readFileSync(join(ROOT, "docs", "state-machines.md"), "utf8");
const rows = [
  ...doc.matchAll(
    /^\|\s*([^|]+?)\s*\|[^|]*\|\s*([^|]*?)\s*\|\s*(explicit|guarded|implicit)\s*\|\s*([^|]*?)\s*\|$/gm
  ),
].map((m) => ({
  name: m[1],
  owners: paths(m[2]),
  status: m[3],
  tests: paths(m[4]),
}));
function paths(cell) {
  return [...cell.matchAll(/`([^`]+)`/g)]
    .map((m) => m[1])
    .filter((p) => p.includes("/"));
}
const problems = [];
for (const row of rows) {
  for (const p of [...row.owners, ...row.tests])
    if (!existsSync(join(ROOT, p))) problems.push(`${row.name}: missing ${p}`);
  if (row.status === "explicit") {
    const marked = row.owners.some(
      (p) =>
        existsSync(join(ROOT, p)) &&
        readFileSync(join(ROOT, p), "utf8").includes(
          `@stateMachine('${row.name}')`
        )
    );
    if (!marked)
      problems.push(
        `${row.name}: explicit row but no owner carries @stateMachine('${row.name}')`
      );
  }
}
const names = new Set(rows.map((r) => r.name));
const cited = new Set(rows.flatMap((r) => [...r.owners, ...r.tests]));
function* walk(dir) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) yield* walk(full);
    else if (/\.tsx?$/.test(entry)) yield full;
  }
}
for (const full of walk(join(ROOT, "src"))) {
  const path = relative(ROOT, full);
  const text = readFileSync(full, "utf8");
  for (const m of text.matchAll(/@stateMachine\('([^']+)'\)/g))
    if (!names.has(m[1]))
      problems.push(
        `${path}: marker '${m[1]}' has no row in docs/state-machines.md`
      );
  if (/\.test\.tsx?$/.test(path)) continue;
  const useStates = (text.match(/\buseState[<(]/g) ?? []).length;
  if (useStates >= 3 && !cited.has(path))
    problems.push(
      `${path}: ${useStates} useState calls in a file the catalog does not cite (add a row or extract a machine)`
    );
}
if (problems.length > 0) {
  console.error("FAIL check-state-machines:");
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}
console.log(`PASS check-state-machines: ${rows.length} row(s) verified.`);
