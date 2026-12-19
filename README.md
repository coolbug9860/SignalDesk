# SignalDesk

SignalDesk helps market researchers **decide which report ideas to pursue**. It turns news and public records into a ranked shortlist, links each suggestion to its source and exports research briefs for editorial review.

<picture>
  <source media="(max-width: 700px)" srcset="docs/workflow-mobile.svg">
  <img src="docs/workflow.svg" width="100%" alt="A factory orders 80 inspection robots. SignalDesk checks an AI-proposed report topic against a dated source. Without one the topic is held back. Editors can review ranked topics and export a research brief.">
</picture>

[**Try the interactive demo**](https://coolbug9860.github.io/SignalDesk/) · [Setup](#run-the-dashboard-locally) · [Test results](https://github.com/coolbug9860/SignalDesk/actions/workflows/ci.yml) · [MIT licence](LICENSE)

## Try the source check

Open the [demo](https://coolbug9860.github.io/SignalDesk/) and select **Industrial robotics**. Click **Remove source** to see the topic lose its score, then **Restore source** to bring it back. Under **Healthcare**, compare the dated pilot with the undated proposal.

The demo uses synthetic records, illustrative scores and the application's source matching code. No account or API key is required. To try it offline, open `docs/index.html` after downloading the source.

## Full dashboard

![SignalDesk dashboard with synthetic research topics](docs/dashboard.jpg)

*Full dashboard with synthetic records. The browser demo focuses on source matching and exports a short text brief.*

[Roadmap](ROADMAP.md) · [Contributing](CONTRIBUTING.md) · [Report an issue](https://github.com/coolbug9860/SignalDesk/issues)

## Try the evidence check offline

With Node.js 24, open a terminal in the folder containing SignalDesk. If you downloaded a GitHub ZIP, use the extracted folder name in the first command. This example uses synthetic records and the same [evidence resolver](src/services/evidence.ts) as the application. It needs no npm install, account or API key.

```sh
cd SignalDesk
node examples/evidence.mjs
```

Expected output

```text
Matched A1 to https://bulletin.test/factory
Rejected A2 and caught an entirely unmatched batch.
```

The [example](examples/evidence.mjs) supplies two suggestions and one source. A1 gets its URL and date from the source record even when the suggestion contains a conflicting URL. A2 has no matching record. If every suggestion fails, the resolver raises an error. Matching a record does not verify the underlying claim.

## Run the dashboard locally

Use Node.js 24 with npm. From the SignalDesk directory, run `npm ci`. Copy [.env.example](.env.example) to `.env` in the project root. On Windows PowerShell use `Copy-Item .env.example .env`. On macOS or Linux use `cp .env.example .env`.

| Variable | Local setting |
| --- | --- |
| `SIGNALDESK_USERNAME`, `SIGNALDESK_PASSWORD` | Choose a username and a unique password for the dashboard. |
| `GEMINI_API_KEY` | Supply your own key for AI analysis. |
| `ALLOWED_ORIGIN` | Use `http://localhost:8080` for the URL below. |
| `MEMORY_FILE_PATH` | Set to `./signaldesk-memory.json` for local history, especially on Windows. |

Leave unused provider credentials empty. Live analysis contacts external services and may consume paid quota. Keep keys in the server environment and use non-confidential data for trials. The server listens on all interfaces, so use a trusted network and restrict inbound connections.

```sh
npm run build
npm start
```

Open [the dashboard](http://localhost:8080) and sign in with your chosen credentials. Rebuild after changing frontend code. If a browser request is blocked, check that the browser origin matches `ALLOWED_ORIGIN` including the port, then restart the server.

## How recommendations are produced

| Stage | What to inspect |
| --- | --- |
| Collection | [Express server](server.ts) coordinates feeds and public records such as SEC filings and procurement notices. Coverage depends on provider availability and credentials. |
| Topic generation | [Gemini integration](src/services/geminiService.ts) proposes research topics. [Evidence checks](src/services/evidence.ts) link proposals to dated records from the run. |
| Prioritisation | [Orchestrator](src/services/intelligenceOrchestrator.ts) coordinates scoring, freshness and deduplication. [Action classification](src/services/actionClassificationEngine.ts) helps editors prioritise review. |
| Editorial review | Inspect the original source before publishing. The dashboard supports research briefs and [Word export](src/services/briefExportServer.ts). |

## Development

Run `npm run lint` for TypeScript checks, `npm test` for Vitest and `npm run build` for production bundles. See [contributing](CONTRIBUTING.md) for a focused first test.

## Project origin

SignalDesk is a standalone adaptation by Chetan Channe of [Intelligence Engine](https://github.com/coolbug9860/Intelligence-Engine/tree/77849bff695f4ae19621e558901f8a8a25091c06). Earlier commits and pull requests belong to the upstream project. This copy has separate login variables, storage keys and branding. Research history starts empty. New outcomes default to the ignored local file signaldesk-outcomes.json. Leave GITHUB_PAT unset for local use.

For SEC requests set EDGAR_USER_AGENT in .env to your own application name and monitored contact address. The provider receives this identifier. Other external services require their own accounts or credentials. The Trends workflow is manual and requires its own GitHub secrets.

The scoring prompts assume a syndicated B2B research business. Any example prices are illustrative assumptions. Review those assumptions in src/services before using the results for a different business model.

## Licence

Copyright © 2026 Chetan Channe. SignalDesk is available under the [MIT License](LICENSE). Third-party dependencies retain their respective licences.
