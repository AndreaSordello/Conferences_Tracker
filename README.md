# Conference Deadline Tracker

A static GitHub Pages site for major computer networking and security conference submission deadlines: IMC, CoNEXT, SIGCOMM, NSDI, USENIX Security, NDSS, IEEE S&P, and ACM CCS. Deadline records require an official source and human verification.

## Local use

Requires Node 20 or later.

```bash
npm test
npm run check:data
npm run build
```

Open `dist/index.html` through a local static server (for example `npx serve dist`) to use the site. `npm run collect` fetches the configured official pages into ignored `.cache/` files; it never changes verified data.

## Data and adding conferences

Edit `data/conferences.json` to add or change a conference. Keep `id` stable and list only official conference/CFP URLs in `officialUrls`. Add a verified record to `data/deadlines.json` only after checking the source. Its required fields are:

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

## Automated collection and review

`collect-deadlines.yml` runs daily at 05:17 UTC and can also be started manually from the Actions tab. It fetches only URLs in `data/conferences.json`. A normal parser alone cannot reliably interpret varied CFP prose, so the workflow optionally uses an AI extraction fallback. It produces `data/proposed-deadline-changes.md`, opens or updates a PR, and **never modifies `data/deadlines.json`**. A failed page fetch or unclear candidate leaves existing verified records intact. The report calls out potential changed dates/extensions alongside the old value.

Reviewers should:

1. Follow every source link and confirm edition, track, round, type, local date/time, and zone.
2. Reject any ambiguous item; do not fill gaps from memory or another site.
3. Manually add/update the verified record and source excerpt in a separate commit or the reviewed PR.
4. Run `npm test && npm run build` before merging.

Extraction uses GitHub Copilot CLI, including the Copilot Free allowance, not an OpenAI API key. For a personal repository, create a fine-grained GitHub personal access token with the account permission **Copilot Requests: read** and store it as the Actions secret `COPILOT_GITHUB_TOKEN`. Do not paste the token into the repository. Copilot usage consumes the token owner's allowance, including when another authorized user runs the workflow. Copilot Free has a limited monthly allowance and automatic model selection; check your GitHub billing settings and usage. If authentication fails or the allowance is exhausted, the report records the failure and verified deadlines remain unchanged. No token means extraction is skipped and reported. See [GitHub's Copilot CLI authentication guide](https://docs.github.com/en/copilot/how-tos/copilot-cli/set-up-copilot-cli/authenticate-copilot-cli).

I investigated GitHub Agentic Workflows (`gh aw`). It compiles Markdown workflow definitions into Actions YAML with agent guardrails. This project uses ordinary Actions and Copilot CLI for extraction, with a separate validation and human review step. See [GitHub Agentic Workflows overview](https://github.github.com/gh-aw/about/).

## Enable GitHub Pages and Actions

After pushing this repository yourself, go to **Settings → Pages**, choose **GitHub Actions** as the source, and allow Actions if your organization restricts it. The deployment workflow runs on pushes to `main`; change `main` in `.github/workflows/deploy-pages.yml` if your default branch differs. Review the workflow permissions and configure `COPILOT_GITHUB_TOKEN` before enabling scheduled collection.
