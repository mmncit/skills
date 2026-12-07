import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, test } from "node:test";
import { releaseInfo } from "./release-info.mjs";

let directory;
const git = (...args) => execFileSync("git", args, { cwd: directory, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();

beforeEach(() => {
  directory = mkdtempSync(join(tmpdir(), "skills-release-"));
  git("init", "-b", "main");
  git("config", "user.name", "Release test");
  git("config", "user.email", "release@example.test");
  git("config", "commit.gpgsign", "false");
  writeFileSync(join(directory, "skill.md"), "First revision\n");
  git("add", "skill.md");
  git("commit", "-m", "Initial fixture");
  git("update-ref", "refs/remotes/origin/main", "HEAD");
});

afterEach(() => rmSync(directory, { recursive: true, force: true }));

test("resolves lightweight and annotated release tags to commits", () => {
  const commit = git("rev-parse", "HEAD");
  git("tag", "v1.2.3");
  git("tag", "-a", "v2.0.0", "-m", "Release fixture");
  assert.deepEqual(releaseInfo("v1.2.3", directory), { tag: "v1.2.3", commit });
  assert.deepEqual(releaseInfo("v2.0.0", directory), { tag: "v2.0.0", commit });
});

test("rejects malformed versions and workflow-output injection", () => {
  for (const tag of [undefined, "main", "1.2.3", "v1.2", "v01.2.3", "v1.2.3-rc.1", "v1.2.3\n", "v1.2.3\ncommit=wrong", "v1.2.3; echo unsafe"]) {
    assert.throws(() => releaseInfo(tag, directory), /vMAJOR\.MINOR\.PATCH/);
  }
});

test("requires an existing tag rather than a branch with the same name", () => {
  git("branch", "v1.2.3");
  assert.throws(() => releaseInfo("v1.2.3", directory), /tag.*not found/i);
});

test("rejects a tag whose commit is outside the default branch history", () => {
  git("checkout", "-b", "unmerged");
  writeFileSync(join(directory, "skill.md"), "Unreviewed revision\n");
  git("commit", "-am", "Unmerged fixture");
  git("tag", "v1.2.3");
  assert.throws(() => releaseInfo("v1.2.3", directory), /origin\/main/);
});

test("allows an older version still reachable from the default branch", () => {
  const commit = git("rev-parse", "HEAD");
  git("tag", "v0.1.0");
  writeFileSync(join(directory, "skill.md"), "Later revision\n");
  git("commit", "-am", "Later fixture");
  git("update-ref", "refs/remotes/origin/main", "HEAD");
  assert.deepEqual(releaseInfo("v0.1.0", directory), { tag: "v0.1.0", commit });
});

test("rejects a tag moved to another main commit after validation", () => {
  git("tag", "v1.2.3");
  const { commit } = releaseInfo("v1.2.3", directory);
  writeFileSync(join(directory, "skill.md"), "Replacement revision\n");
  git("commit", "-am", "Replacement fixture");
  git("update-ref", "refs/remotes/origin/main", "HEAD");
  git("tag", "-f", "v1.2.3");
  assert.throws(() => releaseInfo("v1.2.3", directory, commit), /moved since validation/);
});

test("CLI writes the validated tag and commit for GitHub Actions", () => {
  git("tag", "v1.2.3");
  const output = join(directory, "outputs");
  const result = spawnSync(process.execPath, [fileURLToPath(new URL("./release-info.mjs", import.meta.url)), "v1.2.3"], {
    cwd: directory, env: { ...process.env, GITHUB_OUTPUT: output }, encoding: "utf8",
  });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(readFileSync(output, "utf8"), `tag=v1.2.3\ncommit=${git("rev-parse", "HEAD")}\n`);
});
