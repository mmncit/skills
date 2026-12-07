import { execFileSync } from "node:child_process";
import { appendFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

export function releaseInfo(tag, cwd = process.cwd(), expectedCommit) {
  if (typeof tag !== "string" || tag !== tag.trim() || !/^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(tag)) {
    throw new Error("Use an existing release tag in vMAJOR.MINOR.PATCH format.");
  }
  const git = (...args) => execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  let commit;
  try {
    commit = git("rev-parse", "--verify", `refs/tags/${tag}^{commit}`);
  } catch {
    throw new Error(`Release tag ${tag} was not found.`);
  }
  try {
    git("merge-base", "--is-ancestor", commit, "refs/remotes/origin/main");
  } catch {
    throw new Error(`${tag} must point to a commit reachable from origin/main.`);
  }
  if (expectedCommit !== undefined && commit !== expectedCommit) {
    throw new Error(`${tag} moved since validation; choose a new version tag.`);
  }
  return { tag, commit };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const info = releaseInfo(process.argv[2], process.cwd(), process.argv[3]);
    if (process.env.GITHUB_OUTPUT) {
      appendFileSync(process.env.GITHUB_OUTPUT, `tag=${info.tag}\ncommit=${info.commit}\n`);
    }
    console.log(`${info.tag}: ${info.commit}`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
