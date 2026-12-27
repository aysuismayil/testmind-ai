import { csvCell } from "@/lib/export/csv";

export const SEVERITIES = ["Critical", "Major", "Minor", "Trivial"] as const;
export const PRIORITIES = ["Highest", "High", "Medium", "Low", "Lowest"] as const;
export const REPRODUCIBILITY = ["Always", "Often", "Sometimes", "Rarely", "Could not reproduce again"] as const;

export interface BugReport {
  title: string;
  environment: string;
  preconditions: string;
  /** One step per line. */
  steps: string;
  expected: string;
  actual: string;
  severity: (typeof SEVERITIES)[number];
  priority: (typeof PRIORITIES)[number];
  reproducibility: (typeof REPRODUCIBILITY)[number];
}

export const EMPTY_BUG_REPORT: BugReport = {
  title: "",
  environment: "",
  preconditions: "",
  steps: "",
  expected: "",
  actual: "",
  severity: "Major",
  priority: "Medium",
  reproducibility: "Always",
};

export interface BugReportIssue {
  field: keyof BugReport;
  level: "required" | "tip";
  message: string;
}

/** Splits text into steps and removes numbers or bullets that the user typed. */
export function parseSteps(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.replace(/^\s*(?:\d+[.)]|[-*•])\s+/, "").trim())
    .filter(Boolean);
}

const REQUIRED: Array<[keyof BugReport, string]> = [
  ["title", "Add a bug title."],
  ["environment", "Add the environment: app version, device, OS or browser."],
  ["steps", "Add the steps to reproduce."],
  ["expected", "Add the expected result."],
  ["actual", "Add the actual result."],
];

const VAGUE = /\b(not working|doesn['’]?t work|does not work|broken|bug|error|issue|problem)\b/i;
const EMAIL = /[\w.+-]+@[\w-]+\.[\w.]+/;
const SECRET = /\b(password|passwd|token|api[ _-]?key|secret)\b\s*[:=]\s*\S+/i;

/** Rule-based checks. They look for common gaps; they do not judge if the bug is real. */
export function checkBugReport(report: BugReport): BugReportIssue[] {
  const issues: BugReportIssue[] = REQUIRED.filter(([field]) => !report[field].trim()).map(([field, message]) => ({
    field,
    level: "required",
    message,
  }));
  const tip = (field: keyof BugReport, message: string) => issues.push({ field, level: "tip", message });

  const title = report.title.trim();
  if (title && title.split(/\s+/).length < 5 && VAGUE.test(title)) {
    tip("title", "The title is vague. Say what happens, where, and when.");
  }
  if (title.length > 120) tip("title", "The title is long. Try to keep it under 120 characters.");
  if (parseSteps(report.steps).length === 1) {
    tip("steps", "There is only one step. Start from a point that anyone can reach.");
  }
  const expected = report.expected.trim().toLowerCase();
  if (expected && expected === report.actual.trim().toLowerCase()) {
    tip("actual", "Expected and actual results are the same. Describe the difference.");
  }
  if (report.severity === "Critical" && ["Low", "Lowest"].includes(report.priority)) {
    tip("priority", "Critical severity with low priority is unusual. Explain why, or check the values.");
  }
  const text = Object.values(report).join("\n");
  if (EMAIL.test(text) || SECRET.test(text)) {
    tip("steps", "The report may contain an email address, password or token. Remove real personal data and secrets.");
  }
  return issues;
}

function sections(report: BugReport): Array<[string, string]> {
  return [
    ["Environment", report.environment.trim()],
    ["Preconditions", report.preconditions.trim() || "None"],
    ["Expected result", report.expected.trim()],
    ["Actual result", report.actual.trim()],
  ];
}

const DETAILS: Array<[string, "severity" | "priority" | "reproducibility"]> = [
  ["Severity", "severity"],
  ["Priority", "priority"],
  ["Reproducibility", "reproducibility"],
];

/** Stops Jira from reading brackets in the text as macros or links. */
const jiraText = (text: string) => text.replace(/[{}[\]]/g, "\\$&");

/** Jira wiki markup, without the title, because the title goes in the Summary field. */
export function toJiraMarkup(report: BugReport): string {
  const [environment, preconditions, expected, actual] = sections(report).map(
    ([name, text]) => `h3. ${name}\n${jiraText(text)}`
  );
  const steps = `h3. Steps to reproduce\n${parseSteps(report.steps)
    .map((step) => `# ${jiraText(step)}`)
    .join("\n")}`;
  const details = `h3. Details\n${DETAILS.map(([name, key]) => `* *${name}:* ${report[key]}`).join("\n")}`;
  return [environment, preconditions, steps, expected, actual, details].join("\n\n") + "\n";
}

export function toMarkdown(report: BugReport, { withTitle = true } = {}): string {
  const [environment, preconditions, expected, actual] = sections(report).map(([name, text]) => `### ${name}\n\n${text}`);
  const steps = `### Steps to reproduce\n\n${parseSteps(report.steps)
    .map((step, i) => `${i + 1}. ${step}`)
    .join("\n")}`;
  const details = `### Details\n\n${DETAILS.map(([name, key]) => `- **${name}:** ${report[key]}`).join("\n")}`;
  const body = [environment, preconditions, steps, expected, actual, details].join("\n\n") + "\n";
  return withTitle ? `## ${report.title.trim()}\n\n${body}` : body;
}

/** One header row and one bug. The columns can be mapped in Jira's CSV import. */
export function toCsv(report: BugReport): string {
  const row: Array<[string, string]> = [
    ["Summary", report.title.trim()],
    ["Issue Type", "Bug"],
    ["Priority", report.priority],
    ["Severity", report.severity],
    ["Reproducibility", report.reproducibility],
    ["Environment", report.environment.trim()],
    ["Description", toJiraMarkup(report)],
  ];
  return [row.map(([name]) => csvCell(name)), row.map(([, value]) => csvCell(value))]
    .map((cells) => cells.join(","))
    .join("\r\n")
    .concat("\r\n");
}

export function toJson(report: BugReport): string {
  return JSON.stringify({ ...report, steps: parseSteps(report.steps) }, null, 2);
}

export function fileName(report: BugReport): string {
  const slug = report.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 50)
    .replace(/^-+|-+$/g, "");
  return `bug-${slug || "report"}`;
}

/** Made-up products and data. */
export const BUG_REPORT_EXAMPLES: Array<{ label: string; report: BugReport }> = [
  {
    label: "Web: checkout",
    report: {
      title: "Checkout charges full price after a 20% promo code is applied",
      environment: "Demo Shop 3.4.1 (staging), Chrome 143, Windows 11",
      preconditions: "The cart has one item for $50.00. Promo code SAVE20 is active.",
      steps: "Open the cart\nEnter SAVE20 and click Apply\nCheck that the total shows $40.00\nClick Pay and finish the order\nOpen the order confirmation",
      expected: "The order total is $40.00, the same as in the cart.",
      actual: "The order total is $50.00. The discount is missing.",
      severity: "Critical",
      priority: "Highest",
      reproducibility: "Always",
    },
  },
  {
    label: "Mobile: notifications",
    report: {
      title: "Push notification shows the old profile name after the user changes it",
      environment: "Demo Fitness 2.1.0 (build 87), iPhone 15, iOS 26.1",
      preconditions: "The user is logged in. Push notifications are on. The profile name is Sam.",
      steps: "Open Profile\nChange the name from Sam to Alex and tap Save\nClose the app\nWait for the daily reminder",
      expected: "The reminder says: Alex, time for your workout!",
      actual: "The reminder says: Sam, time for your workout! The app itself shows Alex.",
      severity: "Minor",
      priority: "Medium",
      reproducibility: "Always",
    },
  },
  {
    label: "API: bookings",
    report: {
      title: "POST /bookings returns 500 when the end date is before the start date",
      environment: "Demo Booking API v2 (staging), Postman 11",
      preconditions: "The request has a valid test user session.",
      steps: "Create a POST request to /bookings\nSet startDate to 2027-03-10 and endDate to 2027-03-08\nSend the request",
      expected: "Status 400 with a clear message about the dates.",
      actual: "Status 500 with the text Internal Server Error.",
      severity: "Major",
      priority: "High",
      reproducibility: "Always",
    },
  },
];
