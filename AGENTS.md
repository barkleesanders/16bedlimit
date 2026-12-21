# AGENTS.md — 16bedlimit operating rules

Distilled 2026-12-20. This site's core promise: every figure carries its source.

## Primary source discipline (non-negotiable)
- Every statistic, date, statute citation, and enrollment number on this site must link to or name its primary source: CMS, the IMD exclusion statute text, state Medicaid plan pages, or peer-reviewed studies.
- Third-party summaries (news articles, advocacy blogs, Wikipedia) are untrusted until cross-checked against the statute or agency page.
- If two sources conflict, lead with the official source and flag the discrepancy in the text.
- Date-stamp every data pull. Note when the source last updated.

## Evidence before claims
- No "studies show" without naming the study. No "experts say" without the expert.
- Numeric claims cite the calculation or dataset inline.
- Before publishing a new section, re-verify any load-bearing claim against the current primary source. A prior "verified" note is a hypothesis.

## Content boundaries
- This is a public advocacy site about federal Medicaid policy. Keep it factual, sourced, and free of personal case details, health information, or credentials.
- Litigation strategy documents stay out of the public repo; they belong in the private workspace.

## Deploy gates
- After any content change, verify the built page renders the cited sources correctly.
- Run the link-check: every outbound citation URL must return 200 or be marked as archived.
