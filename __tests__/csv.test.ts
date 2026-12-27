import { generateMockReport } from "@/lib/ai/mock-provider";
import { reportToCsv } from "@/lib/export/csv";

describe("reportToCsv", () => {
  const report = generateMockReport("As a user, I want to log in with my email and password.");

  it("starts with the header row", () => {
    expect(reportToCsv(report).split("\r\n")[0]).toBe(
      '"ID","Title","Type","Priority","Preconditions","Steps","Expected Result"'
    );
  });

  it("exports each test case once", () => {
    const all = [...report.positiveTests, ...report.negativeTests, ...report.edgeCases, ...report.testCases];
    const unique = new Set(all.map((c) => c.title));
    expect(reportToCsv(report).trim().split("\r\n")).toHaveLength(unique.size + 1);
  });

  it("escapes quotes and blocks spreadsheet formulas", () => {
    const testCase = {
      id: "1",
      title: '=SUM(A1) "quoted"',
      steps: ["Open the page", "Click Save"],
      expectedResult: "Saved, with no errors",
      priority: "High" as const,
    };
    const csv = reportToCsv({ ...report, positiveTests: [testCase], negativeTests: [], edgeCases: [], testCases: [] });
    expect(csv).toContain(`"'=SUM(A1) ""quoted"""`);
    expect(csv).toContain('"1. Open the page\n2. Click Save"');
  });
});
