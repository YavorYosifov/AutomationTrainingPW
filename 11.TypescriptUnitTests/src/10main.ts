import { readRequests, writeSummary } from './10files';
import { resolve } from 'node:path';
import { slaHours } from './sla';
import {validateAll } from './10validation'
import {
  buildCategorySummary,
  buildReport,
  printCategorySummary,
  printReport,
} from './10report';


// Run with: npx tsx 10TypeScriptFundamentals6/src/main.ts [path]
const INPUT_PATH = process.argv[2] ?? resolve(__dirname, 'data/requests.json');

function main(): void {
  const raw = readRequests(INPUT_PATH); // unknown[]
  const { validRequests, invalidRequests } = validateAll(raw);
  const report = buildReport(validRequests);
  const categorySummary = buildCategorySummary(validRequests);
  printReport(report, invalidRequests);
  printCategorySummary(categorySummary);
  writeSummary(resolve(__dirname, 'summary.json'), report);
  writeSummary(resolve(__dirname, 'category-summary.json'), categorySummary);
  process.exitCode = invalidRequests.length > 0 ? 1 : 0;
}

main();
