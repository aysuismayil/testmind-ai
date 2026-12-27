import Link from "next/link";

const FEATURES = [
  { title: "Test Scenarios", desc: "High-level scenarios covering the full breadth of the requirement." },
  { title: "Detailed Test Cases", desc: "Step-by-step cases with preconditions and expected results." },
  { title: "Positive & Negative Tests", desc: "Happy paths alongside deliberate failure and validation cases." },
  { title: "Edge Cases", desc: "Boundary values, race conditions, and unusual real-world situations." },
  { title: "Smoke & Regression Checklists", desc: "Fast sanity checks and safety nets for future changes." },
  { title: "API Testing Ideas", desc: "Backend-focused test ideas for the endpoints behind the feature." },
  { title: "Accessibility Checklist", desc: "Practical WCAG-aligned checks so nobody is left out." },
  { title: "Clarifications, Risks & Gaps", desc: "The questions and blind spots a good QA engineer would raise." },
];

const AI_USE = [
  { name: "Bug Report Helper", text: "No AI. It uses a form, fixed rules and templates." },
  { name: "Test case generator, online demo", text: "No AI. It uses built-in templates and keywords." },
  {
    name: "Test case generator, on your computer",
    text: "Uses OpenAI only if you add your own API key. The key stays on your server and is never sent to the browser.",
  },
];

export default function HomePage() {
  return (
    <div>
      <section className="aurora text-white">
        <div className="mx-auto max-w-5xl px-4 py-16 text-center sm:px-6 sm:py-20">
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
            TestMind AI
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-200">
            Two tools for testers: get draft test cases from a requirement, and write clear bug reports for Jira.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/generator"
              className="inline-flex items-center justify-center rounded-md bg-white px-4 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Generate test cases
            </Link>
            <Link
              href="/bug-report"
              className="inline-flex items-center justify-center rounded-md border border-white/50 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Write a bug report
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
        <h2 className="text-2xl font-bold">What uses AI, and what does not</h2>
        <dl className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-3">
          {AI_USE.map((item) => (
            <div key={item.name}>
              <dt className="font-semibold">{item.name}</dt>
              <dd className="mt-1 text-sm text-slate-600 dark:text-slate-400">{item.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-20 sm:px-6">
        <ol className="grid gap-4 sm:grid-cols-3">
          {[
            { step: "1", title: "Paste", desc: "Paste a requirement, story, or PRD excerpt." },
            { step: "2", title: "Generate", desc: "Click Generate and review the draft." },
            { step: "3", title: "Export", desc: "Copy, edit, or download as Markdown, JSON or CSV." },
          ].map((s) => (
            <li key={s.step} className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold text-white">
                {s.step}
              </span>
              <h3 className="mt-3 font-semibold text-slate-900 dark:text-white">{s.title}</h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{s.desc}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-24 sm:px-6">
        <h2 className="text-center text-2xl font-bold text-slate-900 dark:text-white">
          What the test case generator drafts for you
        </h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <div key={f.title} className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="font-semibold text-slate-900 dark:text-white">{f.title}</h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
