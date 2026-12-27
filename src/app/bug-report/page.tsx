"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/button";
import { downloadTextFile } from "@/lib/download";
import {
  BUG_REPORT_EXAMPLES,
  EMPTY_BUG_REPORT,
  PRIORITIES,
  REPRODUCIBILITY,
  SEVERITIES,
  checkBugReport,
  fileName,
  toCsv,
  toJiraMarkup,
  toJson,
  toMarkdown,
  type BugReport,
} from "@/lib/bug-report";

const DRAFT_KEY = "testmind:bug-report-draft";

const INPUT =
  "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100";
const LABEL = "block text-sm font-medium text-slate-800 dark:text-slate-200";

const TEXT_FIELDS: Array<{ key: keyof BugReport; label: string; rows: number; hint: string; optional?: boolean }> = [
  { key: "title", label: "Bug title", rows: 2, hint: "What happens, where, and when" },
  { key: "environment", label: "Environment", rows: 2, hint: "App version, device, OS or browser" },
  { key: "preconditions", label: "Preconditions", rows: 2, hint: "What must be true before step 1", optional: true },
  { key: "steps", label: "Steps to reproduce", rows: 5, hint: "One step per line. Numbers are added for you." },
  { key: "expected", label: "Expected result", rows: 2, hint: "What should happen" },
  { key: "actual", label: "Actual result", rows: 2, hint: "What happens now" },
];

const SELECT_FIELDS = [
  { key: "severity", label: "Severity", options: SEVERITIES, hint: "Impact on the user or system" },
  { key: "priority", label: "Priority", options: PRIORITIES, hint: "How soon to fix it" },
  { key: "reproducibility", label: "Reproducibility", options: REPRODUCIBILITY, hint: "How often it happens" },
] as const;

const FORMATS = {
  markdown: {
    label: "Jira Cloud",
    hint: "Markdown. Also works in GitHub and GitLab. If Jira shows plain text, choose the Markdown paste option.",
    render: (report: BugReport) => toMarkdown(report, { withTitle: false }),
  },
  wiki: {
    label: "Jira Data Center",
    hint: "Wiki markup, for Jira Data Center and older Jira editors.",
    render: toJiraMarkup,
  },
};
type Format = keyof typeof FORMATS;

export default function BugReportPage() {
  const [report, setReport] = useState<BugReport>(EMPTY_BUG_REPORT);
  const [format, setFormat] = useState<Format>("markdown");
  const [status, setStatus] = useState("");

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(DRAFT_KEY) ?? "null");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- the draft exists only in the browser
      if (saved && typeof saved === "object") setReport({ ...EMPTY_BUG_REPORT, ...saved });
    } catch {
      // A broken or blocked draft must not stop the page.
    }
  }, []);

  function update(next: BugReport) {
    setReport(next);
    setStatus("");
    try {
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify(next));
    } catch {
      // The form still works without a saved draft.
    }
  }

  async function copy(text: string, what: string) {
    try {
      await navigator.clipboard.writeText(text);
      setStatus(`${what} copied.`);
    } catch {
      setStatus("Copying is blocked in this browser. Select the preview text and copy it.");
    }
  }

  const issues = checkBugReport(report);
  const missing = issues.filter((issue) => issue.level === "required");
  const ready = missing.length === 0;
  const preview = FORMATS[format].render(report);
  const file = fileName(report);

  return (
    <div>
      <section className="aurora text-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <h1 className="text-3xl font-bold sm:text-4xl">Bug Report Helper</h1>
          <p className="mt-3 max-w-2xl text-slate-200">
            Fill in the form and get a clear bug report that is ready for Jira.
          </p>
          <p className="mt-4 inline-block rounded-md bg-white/10 px-3 py-2 text-sm">
            <strong>Template-based, no AI.</strong> Your text stays in this browser.
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-2">
        <form onSubmit={(event) => event.preventDefault()} aria-label="Bug report">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-slate-600 dark:text-slate-400">Examples (made-up apps):</span>
            {BUG_REPORT_EXAMPLES.map((example) => (
              <button
                key={example.label}
                type="button"
                onClick={() => update(example.report)}
                className="rounded-md px-2 py-1 text-sm font-medium text-indigo-700 underline underline-offset-2 hover:bg-indigo-50 dark:text-indigo-300 dark:hover:bg-slate-800"
              >
                {example.label}
              </button>
            ))}
          </div>

          <div className="mt-5 space-y-5">
            {TEXT_FIELDS.map(({ key, label, rows, hint, optional }) => (
              <div key={key}>
                <label htmlFor={key} className={LABEL}>
                  {label}
                  {optional ? " (optional)" : ""}
                </label>
                <textarea
                  id={key}
                  rows={rows}
                  value={report[key]}
                  onChange={(event) => update({ ...report, [key]: event.target.value })}
                  required={!optional}
                  aria-describedby={`${key}-hint`}
                  className={INPUT}
                />
                <p id={`${key}-hint`} className="text-xs text-slate-500 dark:text-slate-400">
                  {hint}
                </p>
              </div>
            ))}
            <div className="grid gap-4 sm:grid-cols-3">
              {SELECT_FIELDS.map(({ key, label, options, hint }) => (
                <div key={key}>
                  <label htmlFor={key} className={LABEL}>
                    {label}
                  </label>
                  <select
                    id={key}
                    value={report[key]}
                    onChange={(event) => update({ ...report, [key]: event.target.value } as BugReport)}
                    aria-describedby={`${key}-hint`}
                    className={INPUT}
                  >
                    {options.map((option) => (
                      <option key={option}>{option}</option>
                    ))}
                  </select>
                  <p id={`${key}-hint`} className="text-xs text-slate-500 dark:text-slate-400">
                    {hint}
                  </p>
                </div>
              ))}
            </div>
            <Button type="button" variant="secondary" onClick={() => update(EMPTY_BUG_REPORT)}>
              Clear form
            </Button>
          </div>
        </form>

        <section aria-label="Result" className="lg:sticky lg:top-20 lg:self-start">
          <h2 className="text-xl font-bold">Quality check</h2>
          {issues.length === 0 ? (
            <p className="mt-2 text-sm text-emerald-700 dark:text-emerald-300">
              No gaps found by the rules. Read the report once more before you send it.
            </p>
          ) : (
            <ul className="mt-2 space-y-1 text-sm" data-testid="issues">
              {issues.map((issue) => (
                <li key={issue.message}>
                  <a href={`#${issue.field}`} className="underline underline-offset-2">
                    <strong>{issue.level === "required" ? "Missing" : "Tip"}:</strong> {issue.message}
                  </a>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-bold">Preview</h2>
            <div className="flex gap-1" role="group" aria-label="Format">
              {(Object.keys(FORMATS) as Format[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={format === key}
                  onClick={() => setFormat(key)}
                  className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                    format === key
                      ? "bg-indigo-600 text-white"
                      : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
                >
                  {FORMATS[key].label}
                </button>
              ))}
            </div>
          </div>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            {FORMATS[format].hint}
          </p>
          <pre
            tabIndex={0}
            data-testid="preview"
            className="mt-2 max-h-96 overflow-auto whitespace-pre-wrap rounded-lg border border-slate-200 bg-white p-4 text-sm dark:border-slate-800 dark:bg-slate-900"
          >
            {preview}
          </pre>

          <div className="mt-4 flex flex-wrap gap-2">
            <Button type="button" disabled={!ready} onClick={() => copy(preview, "Description")}>
              Copy for Jira
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={!ready}
              onClick={() => copy(report.title.trim(), "Title")}
            >
              Copy title
            </Button>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            <Button
              type="button"
              variant="secondary"
              disabled={!ready}
              onClick={() => downloadTextFile(`${file}.md`, toMarkdown(report), "text/markdown")}
            >
              Download .md
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={!ready}
              onClick={() => downloadTextFile(`${file}.csv`, toCsv(report), "text/csv")}
            >
              Download .csv
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={!ready}
              onClick={() => downloadTextFile(`${file}.json`, toJson(report), "application/json")}
            >
              Download .json
            </Button>
          </div>
          <p role="status" className="mt-3 min-h-5 text-sm text-slate-700 dark:text-slate-300">
            {status || (ready ? "" : `Fill in ${missing.length} required field${missing.length > 1 ? "s" : ""} to copy or export.`)}
          </p>
        </section>
      </div>
    </div>
  );
}
