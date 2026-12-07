# Portfolio GitHub workflow

The intended repository is **https://github.com/zoeiee/portfolio**, PRIVATE,
standalone, with `main` as its default branch. `.portfolio-sync.json` holds only
non-secret project policy. `configured: false` means remote setup is still
pending; the repository is not claimed to exist until setup verifies it.

The connected GitHub profile is `zoeiee`; its email matches the existing author
`Aditi Jha <aditijha934@gmail.com>`. Existing commits and genuine dates are
preserved. No contribution activity is manufactured. GitHub attributes qualifying
commits through an associated email and default branch; private-contribution
visibility remains the account owner's existing profile preference.

## One-time local authentication

The GitHub connector and the Mac's GitHub CLI have separate authentication.
The CLI is necessary for a native job that runs without Codex. Authenticate it
with the supported `gh auth login --hostname github.com --git-protocol https --web --scopes user:email`
flow; credentials stay in the CLI/macOS store, never in this repository.

After authentication, `npm run git:setup` verifies the owner/email, audits history,
runs checks, prepares a new private repository if absent, and safely connects
`origin`. An existing nonempty destination or unrelated remote is left alone.
An existing ancestral local `main` is fast-forwarded; the former `codex/*` branch
and checkpoint tags remain recoverable. Git authentication is configured locally
for this repository. No history is reset or force-pushed. Setup verifies the
remote SHA and GitHub author attribution, then marks the policy configured.

## After every completed development prompt

`AGENTS.md` records the user's standing authorization to review, validate,
commit and push each meaningful completed change:

```sh
npm run sync:begin
# Implement and visually verify the requested change.
npm run sync:review -- --message "feat: describe the completed change"
npm run sync:session
npm run sync:status
```

Review runs lint, TypeScript, unit tests, production build and whitespace checks.
It also rejects sensitive paths, potential credentials, symlinks and unusually
large files. A fingerprint covers HEAD, branch, filenames, contents and deletions.
Only this exact reviewed snapshot can be committed. Failed checks or changed
files require another review; no empty commits are created. Remote divergence
is reported without merging, rebasing, resetting or force-pushing.

## Native daily check

`npm run sync:install` installs the per-user macOS LaunchAgent
`com.aditijha.portfolio-sync`. It runs around **21:00 Asia/Kolkata**, independently
of Codex. A five-minute timer checks the actual IST clock as well as the native
21:00 calendar trigger, preserving the requested time if the Mac's timezone
changes. Successful/no-op runs occur at most once per IST date. A sleeping Mac
can catch up when it wakes after 21:00; a powered-off or logged-out Mac cannot run
the job. It does not create backdated commits to fill missed days.

The daily job commits only an exact snapshot already marked reviewed, or retries
a commit with a successful validation receipt. Unreviewed/manual edits are
treated as ambiguous and left untouched, with a local status explaining why.
Active development, conflicts, failed checks, a different account/remote,
divergence or detected deployments also block automatic pushing. This prevents
an evening timer from publishing unfinished work. For deployment integrations
added later, review branch policy before enabling default-branch synchronization.

Native schedule and logs are machine-local:

- `~/Library/LaunchAgents/com.aditijha.portfolio-sync.plist`
- `~/Library/Logs/PortfolioSync/stdout.log` and `stderr.log`
- `.git/portfolio-sync-status.json` for the latest result

```sh
npm run sync:status
node scripts/install-sync-launchd.mjs --status
npm run sync:pause      # pause scheduled sync; explicit session work stays possible
npm run sync:resume
npm run sync:unload     # unload the job; keep its recoverable plist and logs
```

If a session was abandoned, inspect the changes before clearing its development
guard with `node scripts/git-sync.mjs --end`. Neither installing the schedule nor
connecting the GitHub plugin alone proves pushes work: local authentication,
repository creation, receipt validation and remote SHA verification must succeed.

GitHub contribution requirements:
[GitHub's troubleshooting guide](https://docs.github.com/en/account-and-profile/how-tos/contribution-settings/troubleshooting-missing-contributions).
