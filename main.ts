// BotArena bidding strategy note:
// Pass when no valid bid exists (ceiling at/below cost 3*size, or size above
// capacity left). Otherwise bid cost+1 plus a scarcity share of the room to
// the ceiling: the scarcer capacity is against orders left, and the larger
// the order, the closer to the ceiling; seat 2 shades one point lower to
// break the seat-1 tie priority. Fully deterministic, integer arithmetic.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
for (const name of readdirSync(inDir).filter((f) => f.endsWith(".in"))) {
  const lines = readFileSync(join(inDir, name), "utf8").trim().split(/\r?\n/);
  const n = Number(lines[0]);
  const out: string[] = [];
  for (let i = 1; i <= n; i++) {
    const [order, size, ceiling, capacity, seat] = lines[i].trim().split(/\s+/).map(Number);
    const cost = 3 * size;
    if (ceiling <= cost || size > capacity) { out.push("pass"); continue; }
    const room = ceiling - cost - 1;
    const ordersLeft = 31 - order;
    // scarcity 0..1 as integer percent: capacity per remaining order
    const scarcity = Math.max(0, 100 - Math.floor((capacity * 100) / Math.max(1, ordersLeft * 3)));
    let bid = cost + 1 + Math.floor((room * scarcity) / 100);
    if (seat === 2 && bid > cost + 1) bid -= 1;
    if (bid > ceiling) bid = ceiling;
    if (bid <= cost) bid = cost + 1;
    out.push(String(bid));
  }
  if (out.length !== n) throw new Error("answer count mismatch");
  writeFileSync(join(outDir, name.replace(/\.in$/, ".out")), out.join("\n") + "\n");
}
