# Proposed deadline changes

This is a review artifact. No AI-extracted deadline has been added to `data/deadlines.json`.

## Extraction issues
- https://conferences.sigcomm.org/sigcomm/: Copilot returned invalid JSON.

## Unavailable sources
- nsdi: https://www.usenix.org/conference/nsdi (HTTP 404)
- usenix-security: https://www.usenix.org/conference/usenixsecurity (HTTP 404)

Existing verified records were preserved.

## Rejected candidates
- records[0].timeZone is not IANA/UTC/offset
- records[1].track is required
- records[1].timeZone is not IANA/UTC/offset
- records[2].track is required
- records[2].timeZone is not IANA/UTC/offset
- records[3].track is required
- records[3].timeZone is not IANA/UTC/offset
- records[4].track is required
- records[4].timeZone is not IANA/UTC/offset
- records[5].track is required
- records[5].timeZone is required
- records[5].timeZone is not IANA/UTC/offset
- records[6].track is required
- records[6].timeZone is required
- records[6].timeZone is not IANA/UTC/offset
- records[7].track is required
- records[7].timeZone is required
- records[7].timeZone is not IANA/UTC/offset
- records[7] duplicates an edition/track/round/type
- records[8].track is required
- records[8].timeZone is required
- records[8].timeZone is not IANA/UTC/offset
- records[8] duplicates an edition/track/round/type

## Reviewer action
Confirm each value against the linked official source, then add only confirmed records to `data/deadlines.json` with `verificationStatus: "verified"` and run `npm test`.
