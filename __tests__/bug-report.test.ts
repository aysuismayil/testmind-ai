import {
  BUG_REPORT_EXAMPLES,
  EMPTY_BUG_REPORT,
  checkBugReport,
  fileName,
  parseSteps,
  toCsv,
  toJiraMarkup,
  toJson,
  toMarkdown,
} from "@/lib/bug-report";

const valid = BUG_REPORT_EXAMPLES[0].report;
const tips = (changes: Partial<typeof valid>) =>
  checkBugReport({ ...valid, ...changes })
    .filter((issue) => issue.level === "tip")
    .map((issue) => issue.field);

describe("parseSteps", () => {
  it("removes typed numbers, bullets and empty lines", () => {
    expect(parseSteps("1. Open the app\n\n2) Tap Save\n- Wait\n  Check ")).toEqual([
      "Open the app",
      "Tap Save",
      "Wait",
      "Check",
    ]);
  });

  it("keeps numbers that belong to the step", () => {
    expect(parseSteps("3 items are in the cart\n2.5 MB file is uploaded")).toEqual([
      "3 items are in the cart",
      "2.5 MB file is uploaded",
    ]);
  });
});

describe("checkBugReport", () => {
  it("lists every required field of an empty report", () => {
    expect(checkBugReport(EMPTY_BUG_REPORT).map((issue) => issue.field)).toEqual([
      "title",
      "environment",
      "steps",
      "expected",
      "actual",
    ]);
  });

  it("treats spaces as empty", () => {
    expect(checkBugReport({ ...valid, actual: "  \n" })).toContainEqual(
      expect.objectContaining({ field: "actual", level: "required" })
    );
  });

  it.each(BUG_REPORT_EXAMPLES)("finds no gaps in the example: $label", ({ report }) => {
    expect(checkBugReport(report)).toEqual([]);
  });

  it("gives tips for common mistakes", () => {
    expect(tips({ title: "Login not working" })).toEqual(["title"]);
    expect(tips({ title: "a".repeat(121) })).toEqual(["title"]);
    expect(tips({ steps: "Click Pay" })).toEqual(["steps"]);
    expect(tips({ expected: "Saved", actual: " saved " })).toEqual(["actual"]);
    expect(tips({ severity: "Critical", priority: "Low" })).toEqual(["priority"]);
  });

  it("accepts a title of exactly 120 characters", () => {
    expect(tips({ title: "a".repeat(120) })).toEqual([]);
  });

  it("warns about personal data and secrets", () => {
    expect(tips({ preconditions: "Log in as jane@example.com" })).toEqual(["steps"]);
    expect(tips({ preconditions: "password: hunter2" })).toEqual(["steps"]);
    expect(tips({ preconditions: "The user forgot the password" })).toEqual([]);
  });
});

describe("exports", () => {
  it("builds Jira wiki markup with numbered steps and all fields", () => {
    const text = toJiraMarkup(valid);
    for (const heading of ["Environment", "Preconditions", "Steps to reproduce", "Expected result", "Actual result"]) {
      expect(text).toContain(`h3. ${heading}\n`);
    }
    expect(text).toContain("# Open the cart\n# Enter SAVE20 and click Apply");
    expect(text).toContain("* *Severity:* Critical\n* *Priority:* Highest\n* *Reproducibility:* Always");
  });

  it("escapes brackets that Jira would read as macros or links", () => {
    expect(toJiraMarkup({ ...valid, actual: "Shows {name} and [object Object]" })).toContain(
      "Shows \\{name\\} and \\[object Object\\]"
    );
  });

  it("writes None when there are no preconditions", () => {
    expect(toMarkdown({ ...valid, preconditions: "" })).toContain("### Preconditions\n\nNone");
  });

  it("builds Markdown with or without the title", () => {
    expect(toMarkdown(valid)).toMatch(/^## Checkout charges full price/);
    expect(toMarkdown(valid, { withTitle: false })).toMatch(/^### Environment/);
    expect(toMarkdown(valid)).toContain("1. Open the cart\n2. Enter SAVE20");
  });

  it("builds a CSV that spreadsheets do not run as a formula", () => {
    const csv = toCsv({ ...valid, title: '=1+1 "test"' });
    expect(csv.split("\r\n")[0]).toBe(
      '"Summary","Issue Type","Priority","Severity","Reproducibility","Environment","Description"'
    );
    expect(csv).toContain(`"'=1+1 ""test""","Bug","Highest","Critical"`);
  });

  it("builds JSON with steps as a list", () => {
    expect(JSON.parse(toJson(valid)).steps).toHaveLength(5);
  });

  it("makes a safe file name", () => {
    expect(fileName(valid)).toBe("bug-checkout-charges-full-price-after-a-20-promo-code");
    expect(fileName({ ...valid, title: "???" })).toBe("bug-report");
  });
});
