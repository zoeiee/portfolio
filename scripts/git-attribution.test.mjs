import test from "node:test";
import assert from "node:assert/strict";
import { commitIdentityEnvironment, verifyCommitMetadata } from "./git-attribution.mjs";

const identity = { authorName: "Aditi Jha", authorEmail: "aditijha934@gmail.com" };
const commit = {
  sha: "test-only", authorName: identity.authorName, authorEmail: identity.authorEmail,
  committerName: identity.authorName, committerEmail: identity.authorEmail,
  message: "chore: use the configured personal identity",
};

test("commit environment overrides inherited author and committer identities without changing dates", () => {
  const env = commitIdentityEnvironment(identity, { GIT_AUTHOR_NAME: "Other", GIT_COMMITTER_EMAIL: "other@example.com", PATH: "/bin" });
  assert.equal(env.GIT_AUTHOR_NAME, identity.authorName);
  assert.equal(env.GIT_COMMITTER_EMAIL, identity.authorEmail);
  assert.equal(env.PATH, "/bin");
  assert.equal(env.GIT_AUTHOR_DATE, undefined);
});

test("author, committer and full message must pass before pushing", () => {
  assert.equal(verifyCommitMetadata(commit, identity), commit);
  assert.throws(() => verifyCommitMetadata({ ...commit, authorName: "Codex" }, identity), /author differs/);
  assert.throws(() => verifyCommitMetadata({ ...commit, committerEmail: "codex@openai.com" }, identity), /committer differs/);
  for (const suffix of ["Co-authored-by: Codex <noreply@openai.com>", "Generated with Codex"]) {
    assert.throws(() => verifyCommitMetadata({ ...commit, message: commit.message + "\n\n" + suffix }, identity), /Review its requirements/);
  }
  assert.equal(verifyCommitMetadata({ ...commit, message: commit.message + "\n\nSigned-off-by: Aditi Jha <aditijha934@gmail.com>" }, identity).authorName, identity.authorName);
});
