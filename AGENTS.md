<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Portfolio development and GitHub synchronization

The user authorizes a meaningful commit and GitHub push after **each completed
development prompt**. Do this automatically; do not ask again for routine
commits or pushes within this portfolio. Never publish the site or change
repository visibility as part of synchronization.

- Before editing, inspect status, branch, recent commits and `npm run sync:status`.
  Mark the session in progress with `npm run sync:begin`; the native daily job
  must leave active or incomplete development untouched.
- Preserve unrelated work. Review all intended changes and stage only files
  belonging to the completed task. Keep recoverable checkpoints when requested.
- Run appropriate checks and visually inspect changed interactions. Before the
  session commit, use `npm run sync:review -- --message "feat: describe the completed change"`.
  This runs lint, TypeScript, tests, production build, whitespace and sensitive
  file checks, and records the exact reviewed snapshot in `.git`.
- Run `npm run sync:session` to commit that reviewed snapshot and push it. Do
  not claim a push succeeded until the remote branch SHA matches the local SHA.
  Report the actual commit and push result at the end of each prompt.
- Use the user's verified local identity from `.portfolio-sync.json`. Preserve
  genuine dates, existing commits, branches and tags. No empty commits, fake
  progress, force-pushes or history rewrites.
- The intended private repository is `zoeiee/portfolio`; normal validated work
  belongs on `main`. If working on `codex/*`, review and fast-forward/merge into
  main only when safe; never discard unrelated branch work. For deployment-linked
  branches, preserve the deployed version and use a reviewed development branch.
- Daily synchronization runs through macOS launchd independently of Codex. It
  may commit only an exact reviewed snapshot, retry a validated pending push,
  or do nothing. Unreviewed changes, conflicts, active development, divergent
  history, credentials, failed checks and deployment ambiguity must be left
  untouched and reported through local status/logs.
- Never commit `.env*`, credentials, build output, dependencies, private keys,
  backup archives, QA captures or logs. Never print tokens or store them in the
  project. Authentication belongs in GitHub CLI/macOS credential storage.
- Pause the daily job with `npm run sync:pause`, resume with `npm run sync:resume`,
  or unload it with `npm run sync:unload`. If a task is incomplete, leave the
  development guard in place and report what remains.

## Personal Git identity and attribution

These are the user's standing preferences for future Git operations in this
portfolio, including authorized session commits and native daily synchronization.

- Use `Aditi Jha <aditijha934@gmail.com>` as both Git author and committer.
  This existing identity is associated with the connected GitHub account
  `zoeiee`. Use repository-local Git configuration and the identity in
  `.portfolio-sync.json`. Never substitute a generic Codex/OpenAI identity.
- Keep commit messages concise, conventional and descriptive. Do not add optional
  Codex/OpenAI co-author trailers or promotional generated-by suffixes.
- Use supported configuration for optional attribution when available. The
  installed CLI reports `codex_git_commit` as removed and disabled. Do not add
  obsolete settings or disable mandatory provenance, signing, hooks or policies.
  If a tool requires bot authorship or a mandatory attribution, explain it and
  leave the final commit/push to the user's local Git terminal.
- Before every push, inspect the actual author, committer and complete message of
  each pending commit using `node scripts/git-attribution.mjs origin/main`.
  The session and daily sync scripts perform this same audit. Resolve mismatches
  through user review rather than removing metadata automatically.
- Preserve previously pushed commits and existing history. Do not amend, rebase,
  rewrite authors, force-push, or alter historical Codex attribution without
  explicit permission. These preferences apply to future commits.
- Preserve daily synchronization, its schedule and logs. A moved checkout needs
  the native job's working directory and script path updated to the actual
  repository. Report authentication or remote-visibility blockers accurately.
