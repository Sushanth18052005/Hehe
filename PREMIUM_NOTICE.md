# About the `premium/` directory in this fork

## What it is

`premium/` contains the premium engines of Natively — the Knowledge
Orchestrator, Role Insight, company research, cover letter, salary and
negotiation helpers, the Auto Answer engine, and the License Manager.

In the upstream Natively repository this directory is a private submodule and is
deliberately not published. In **this fork** it is included so that a clone can
run the same app, with the same premium features, that the maintainer runs.

## Why it is allowed here

The Natively Personal Use Source License v1.0 that governs this project states,
in section 3:

> "You are allowed to bypass the Pro and break the encryptions and add licenses
> your self such that it works, Unlock the pro and Enjoy it."

and in section 10:

> "The Software is open source so you can unlock premium features too."

Section 2.6 permits sharing public forks for personal, educational, research or
non-commercial purposes, under the same license. This fork is exactly that: a
personal, non-commercial fork, released under the same license (see `LICENSE`),
with the attribution required by section 6 (see `ATTRIBUTION.md` and the app's
About screen).

## How it was produced

These files are the **compiled JavaScript** of the premium modules, recovered
from the official Natively desktop build (version 3.2.1) so they can run in this
3.3.0 source tree. They are object code, not original source, and they are
unmodified apart from two build-time credential references:

- the Antigravity OAuth client secret and the default calendar client secret
  were replaced with `process.env.NATIVELY_BAKED_*` references, because those
  values are secrets and this repository must not publish secrets. Provide them
  at build time (see `.env.example`) if you need those two integrations; the
  premium features themselves do not depend on them.

No API keys, tokens, licence keys, user data, databases or credentials are
included. The app's local Pro unlock (see `electron/services/proAccess.ts`) makes
the premium features available.

## Licensing and etiquette

- Personal, educational, research and non-commercial use only.
- Keep `LICENSE` and `ATTRIBUTION.md`, and keep the attribution in the app's
  About screen (license section 6).
- Do not sell, host, or otherwise commercialize it (sections 4 and 5).
- Do not use the Natively name or logo as your own product's branding
  (section 7); this fork is named separately and is not affiliated with Natively.

If you are the rights holder and want this removed, open an issue and it will be
taken down.
