# TestMind AI

Two tools for testers: draft test cases from a requirement, and write clear bug reports for Jira.

### [▶ Try the live demo](https://aysuismayil.github.io/testmind-ai/)

No sign-up and no API key.

## What uses AI, and what does not

| Part | Uses AI? | How it works |
|---|---|---|
| Bug Report Helper | No | A form, fixed quality rules and templates |
| Test case generator, online demo | No | Built-in templates and keywords |
| Test case generator, on your computer | Only with your own OpenAI API key | Without a key, it uses the same templates as the demo |

The API key is read only on the server, from `.env.local`. It is never sent to the browser, and the online demo has no key.

All results are drafts. A tester needs to review them.

## Bug Report Helper

[Open the Bug Report Helper](https://aysuismayil.github.io/testmind-ai/bug-report/)

1. Fill in the form, or load one of three examples (web, mobile, API).
2. Check the list of missing fields and tips.
3. Copy the report for Jira, or download it as `.md`, `.csv` or `.json`.

**Fields:** title, environment, preconditions, steps, expected result, actual result, severity, priority, reproducibility.

**Quality rules:** missing required fields, vague or very long titles, a single step, the same expected and actual result, critical severity with low priority, and text that looks like an email address, password or token.

**Two Jira formats:** Markdown for Jira Cloud, and wiki markup for Jira Data Center.

Example (made-up app):

```markdown
### Steps to reproduce

1. Create a POST request to /bookings
2. Set startDate to 2027-03-10 and endDate to 2027-03-08
3. Send the request

### Expected result

Status 400 with a clear message about the dates.

### Actual result

Status 500 with the text Internal Server Error.
```

The rules find common gaps. They cannot tell if a bug is real or if the severity is right.

## Test case generator

Paste a user story, acceptance criteria, PRD excerpt or feature description, and click **Generate**. You get drafts of:

- Test Scenarios
- Detailed Test Cases
- Positive Tests
- Negative Tests
- Edge Cases
- Smoke Testing Checklist
- Regression Testing Checklist
- API Testing Ideas
- Accessibility Testing Checklist
- Clarification Questions
- Risk Areas
- Missing Requirements

Results can be copied, edited in place, and exported as **Markdown**, **JSON**, or **CSV**.
Every generation is saved to a local history so you can revisit it later.

## Features

- 🐞 Bug Report Helper with quality rules, two Jira formats and three exports.
- 🧠 Optional AI analysis via the OpenAI API, with template-based results when there is no key.
- 📝 Structured output covering scenarios, test cases, checklists, API ideas,
  accessibility, clarifications, risks, and missing requirements.
- ✏️ Copy, edit (as Markdown), and download results as `.md`, `.json`, or `.csv` (opens in Excel and Google Sheets).
- 🕘 Local history of past generations, stored in your browser (`localStorage`).
- 🌓 Light / dark mode with system preference detection.
- ♿ Accessible, keyboard-friendly, responsive UI built with Tailwind CSS.
- ✅ Type-safe (TypeScript), linted, and covered by Jest unit and page tests.

## Tech stack

- [Next.js](https://nextjs.org/) (App Router) + React + TypeScript
- [Tailwind CSS](https://tailwindcss.com/) v4
- [OpenAI API](https://platform.openai.com/) (optional)
- Jest + React Testing Library
- Docker + GitHub Actions CI

## Getting started

### Prerequisites

- Node.js 18.18+ (Node 20+ recommended)
- npm

### Installation

```bash
git clone https://github.com/aysuismayil/testmind-ai.git
cd testmind-ai
npm install
```

### Running locally (no API key needed)

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The app works
immediately using the local mock AI provider — no signup, no API key.

### Adding an OpenAI API key (optional)

To use real OpenAI-generated QA reports instead of the mock provider:

1. Copy the example environment file:
   ```bash
   cp .env.example .env.local
   ```
2. Open `.env.local` and set your key:
   ```bash
   OPENAI_API_KEY=sk-your-key-here
   OPENAI_MODEL=gpt-4o-mini
   ```
3. Restart the dev server. TestMind AI will now call the OpenAI API, and will
   automatically fall back to the mock provider if the request ever fails.

### Available scripts

```bash
npm run dev         # Start the development server
npm run build       # Production build
npm run start       # Start the production server (after build)
npm run lint        # Run ESLint
npm run typecheck   # Run the TypeScript compiler (no emit)
npm run test        # Run Jest unit tests
npm run test:watch  # Run Jest in watch mode
```

### Running with Docker

```bash
docker build -t testmind-ai .
docker run -p 3000:3000 testmind-ai
# optionally, with an OpenAI key:
docker run -p 3000:3000 -e OPENAI_API_KEY=sk-your-key-here testmind-ai
```

## Project structure

```
src/
  app/
    page.tsx              # Landing page
    generator/page.tsx     # Generator page (paste requirement, click Generate)
    results/page.tsx       # Results page (structured view + markdown editor)
    history/page.tsx       # History page (saved generations)
    about/page.tsx         # About page
    api/generate/route.ts  # API route: OpenAI or mock provider
  components/               # Reusable UI components
  lib/
    ai/                     # Mock provider, OpenAI provider, orchestration
    storage/                # localStorage history + current report
    export/                 # Markdown / JSON export helpers
__tests__/                  # Jest unit + component tests
.github/workflows/ci.yml    # GitHub Actions CI (lint, typecheck, test, build)
Dockerfile
.env.example
```

## How generation works

1. You paste a requirement and click **Generate**.
2. The client calls the `POST /api/generate` API route.
3. If `OPENAI_API_KEY` is set, the route calls the OpenAI Chat Completions API
   with a structured JSON schema prompt.
4. If no key is set, or the OpenAI call fails for any reason, the route falls
   back to a local, deterministic mock provider — so the app always works.
5. The structured report is returned, saved to local history, and rendered on
   the Results page.

## Contributing

Contributions are welcome! Please see [CONTRIBUTING.md](./CONTRIBUTING.md) for
guidelines on setting up your environment, running checks, and submitting
pull requests.

## License

Released under the [MIT License](./LICENSE).
