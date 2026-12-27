# Conference Deadline Tracker

A static GitHub Pages site for major computer networking and security conference submission deadlines: IMC, CoNEXT, SIGCOMM, NSDI, USENIX Security, NDSS, IEEE S&P, and ACM CCS. Automated records are published automatically.

## Local use

Requires Node 20 or later.

```bash
npm test
npm run check:data
npm run build
```

Open `dist/index.html` through a local static server (for example `npx serve dist`) to use the site. `npm run collect` prepares the local collection cache; source discovery runs in the Copilot extraction step and never changes verified data.

To test extraction for one conference, prepare the cache with `npm run collect` and run `node scripts/agent-extract.mjs imc` with `COPILOT_GITHUB_TOKEN` set. Replace `imc` with another ID from `data/conferences.json`. Omitting the ID checks every conference. The command replaces `.cache/agent-candidates.json` with the results of that run.

## Data and adding conferences

Edit `data/conferences.json` to add or change a conference. Keep `id` stable and provide its full name and area. The agent discovers CFP URLs; verified deadline records retain their official source links. Add a verified record to `data/deadlines.json` only after checking the source. Its required fields are:

```json
{
  "conferenceId": "example-id",
  "edition": "ExampleConf 2030",
  "track": "Main track",
  "round": "Round 1",
  "deadlineType": "full-paper",
  "deadline": "2030-01-15T23:59",
  "timeZone": "UTC",
  "officialSourceUrl": "https://official.example/cfp",
  "sourceExcerpt": "Exact deadline wording copied from the official page.",
  "checkedAt": "2030-01-01",
  "verificationStatus": "verified"
}
```

This is a **schema example, not a real deadline**. Use an IANA zone such as `America/New_York` only when the page unambiguously establishes it; otherwise use the exact published UTC offset. The validator rejects ambiguous/nonexistent DST wall times, unknown conferences, duplicate edition/track/round/type records, and verified records with no evidence excerpt. Multiple tracks and rounds are separate records.

## Automated collection

The collector looks for both the current and next calendar-year editions (using UTC). The site displays those editions, including past deadlines; older records remain stored. Editions must include their four-digit year to appear on the site.

`collect-deadlines.yml` runs daily at 05:17 UTC and can also be started manually on `main` from the Actions tab. Copilot searches for CFP pages and extracts deadline candidates. Valid-looking past and future abstract and full-paper records with an excerpt are committed directly to `data/automated-deadlines.json`, and the Pages workflow deploys them automatically. Validation checks structure, dates and time zones; it cannot establish that the agent's source or interpretation is correct. Missing, invalid or conflicting candidates do not erase existing records, and `data/deadlines.json` remains separate. GitHub Actions must have contents write access and branch protection must allow the bot to push to `main`. The deploy workflow listens for collection completion because pushes made using `GITHUB_TOKEN` don't trigger normal push workflows. Check Actions logs for failures.

Extraction uses GitHub Copilot CLI, including the Copilot Free allowance, not an OpenAI API key. For a personal repository, create a fine-grained GitHub personal access token with the account permission **Copilot Requests: read** and store it as the Actions secret `COPILOT_GITHUB_TOKEN`. Do not paste the token into the repository. Copilot usage consumes the token owner's allowance, including when another authorized user runs the workflow. Copilot Free has a limited monthly allowance and automatic model selection; check your GitHub billing settings and usage. If authentication fails or the allowance is exhausted, the report records the failure and verified deadlines remain unchanged. No token means extraction is skipped and reported. See [GitHub's Copilot CLI authentication guide](https://docs.github.com/en/copilot/how-tos/copilot-cli/set-up-copilot-cli/authenticate-copilot-cli).

I investigated GitHub Agentic Workflows (`gh aw`). It compiles Markdown workflow definitions into Actions YAML with agent guardrails. This project uses ordinary Actions and Copilot CLI for extraction and automatic publication. See [GitHub Agentic Workflows overview](https://github.github.com/gh-aw/about/).

## Enable GitHub Pages and Actions

After pushing this repository yourself, go to **Settings → Pages**, choose **GitHub Actions** as the source, and allow Actions if your organization restricts it. The deployment workflow runs on pushes to `main`; change `main` in `.github/workflows/deploy-pages.yml` if your default branch differs. Review the workflow permissions and configure `COPILOT_GITHUB_TOKEN` before enabling scheduled collection.
