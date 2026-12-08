import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export function commitIdentityEnvironment(identity, base = process.env) {
  return {
    ...base,
    GIT_AUTHOR_NAME: identity.authorName,
    GIT_AUTHOR_EMAIL: identity.authorEmail,
    GIT_COMMITTER_NAME: identity.authorName,
    GIT_COMMITTER_EMAIL: identity.authorEmail,
  };
}

export function verifyCommitMetadata(commit, identity) {
  if (commit.authorName !== identity.authorName || commit.authorEmail !== identity.authorEmail) {
    throw new Error(`Commit ${commit.sha} author differs from the project identity. Review before pushing.`);
  }
  if (commit.committerName !== identity.authorName || commit.committerEmail !== identity.authorEmail) {
    throw new Error(`Commit ${commit.sha} committer differs from the project identity. Review before pushing.`);
  }
  if (/^co-authored-by:\s*.*\b(?:codex|openai)\b/im.test(commit.message) ||
      /^\s*(?:🤖\s*)?(?:generated (?:with|by)|created with|powered by)\s+(?:openai\s+)?codex\b/im.test(commit.message)) {
    throw new Error(`Commit ${commit.sha} includes an AI attribution trailer or promotional suffix. Review its requirements before pushing. No metadata was removed.`);
  }
  return commit;
}

function git(root, args) {
  const result = spawnSync("git", args, { cwd: root, encoding: "utf8", timeout: 15000 });
  if (result.status !== 0) throw new Error(result.stderr || "Git metadata inspection failed.");
  return result.stdout;
}

export function auditCommit(root, ref, identity) {
  const raw = git(root, ["show", "-s", "--format=%H%x00%an%x00%ae%x00%cn%x00%ce%x00%B", ref]);
  const [sha, authorName, authorEmail, committerName, committerEmail, message] = raw.split("\0");
  return verifyCommitMetadata({ sha, authorName, authorEmail, committerName, committerEmail, message: message.trimEnd() }, identity);
}

export function auditPendingCommits(root, identity, base) {
  const refs = base
    ? git(root, ["rev-list", "--reverse", `${base}..HEAD`]).trim().split("\n").filter(Boolean)
    : ["HEAD"];
  return refs.map(ref => auditCommit(root, ref, identity));
}

const file = fileURLToPath(import.meta.url);
if (process.argv[1] && resolve(process.argv[1]) === file) {
  try {
    const root = resolve(dirname(file), "..");
    const identity = JSON.parse(readFileSync(join(root, ".portfolio-sync.json"), "utf8"));
    const commits = auditPendingCommits(root, identity, process.argv[2]);
    console.log(JSON.stringify({ verified: true, commits }, null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
