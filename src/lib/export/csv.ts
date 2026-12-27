import type { QAReport, TestCase } from "@/lib/types";

const HEADERS = ["ID", "Title", "Type", "Priority", "Preconditions", "Steps", "Expected Result"];

/** Quotes a cell, and stops spreadsheet apps from running text that looks like a formula. */
export function csvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

/**
 * Exports every unique test case as CSV. The file opens in Excel and Google Sheets
 * and can be mapped to fields in test management tools that import CSV.
 */
export function reportToCsv(report: QAReport): string {
  const groups: Array<[string, TestCase[]]> = [
    ["Positive", report.positiveTests],
    ["Negative", report.negativeTests],
    ["Edge case", report.edgeCases],
    ["General", report.testCases],
  ];
  const seen = new Set<string>();
  const rows: string[] = [];

  for (const [type, cases] of groups) {
    for (const testCase of cases) {
      if (seen.has(testCase.title)) continue;
      seen.add(testCase.title);
      rows.push(
        [
          `TC-${String(rows.length + 1).padStart(3, "0")}`,
          testCase.title,
          type,
          testCase.priority,
          testCase.preconditions ?? "",
          testCase.steps.map((step, i) => `${i + 1}. ${step}`).join("\n"),
          testCase.expectedResult,
        ]
          .map(csvCell)
          .join(",")
      );
    }
  }

  return [HEADERS.map(csvCell).join(","), ...rows].join("\r\n") + "\r\n";
}
