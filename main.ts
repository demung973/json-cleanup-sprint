// JSON Cleanup Sprint entry, Node.js 22, standard library only.
//
// Reads a JSON array of records from stdin, keeps the FIRST record seen
// for each id (later duplicates are dropped even when their fields
// differ), sorts the survivors by ascending numeric id — negatives
// order numerically, so -10 comes before -2 — and writes the result
// to stdout as one JSON array with every field of every kept record
// preserved exactly as parsed.
//
// Correctness notes:
//   * ids are safe integers, so a Set of numbers dedupes exactly and
//     the comparator (a.id - b.id) can never overflow into a wrong
//     sign: the difference of two safe integers stays finite and its
//     sign is always correct.
//   * Array.prototype.sort is stable in Node 22, and ids are unique
//     after dedupe anyway, so ordering is fully deterministic.
//   * Empty input array yields "[]".
// Efficiency: one pass to dedupe (O(n)), one sort (O(n log n)),
// no intermediate copies of the records themselves, and the output
// is written in a single write so stdout is never interleaved.
import { readFileSync } from 'node:fs';

const records = JSON.parse(readFileSync(0, 'utf8'));

const seen = new Set();
const kept = [];
for (const record of records) {
  if (!seen.has(record.id)) {
    seen.add(record.id);
    kept.push(record);
  }
}

kept.sort((a, b) => a.id - b.id);

process.stdout.write(JSON.stringify(kept) + '\n');
