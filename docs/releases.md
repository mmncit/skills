# Releasing the skills set

A release versions the whole repository. Consumers can install any skill, or the complete collection, from the same tag. Tags use the stable `vMAJOR.MINOR.PATCH` form, such as `v1.0.0`.

Use a patch version for corrections, a minor version for new skills or compatible guidance, and a major version when following the new guidance requires changing an established workflow or output contract. There is no separate version number inside each skill.

## Publish

Merge the change to `main` and fetch it. Choose an unused version, then create and push its tag:

```bash
git fetch origin
git tag -a v1.0.0 origin/main -m "Skills v1.0.0"
git push origin v1.0.0
```

Replace `v1.0.0` with the version being released. Pushing the tag starts [Release skills](../.github/workflows/release.yml). It checks that the tag exists and points into `main` history, validates the tagged collection, runs the release-guard tests, and rechecks the remote tag against the validated commit immediately before publishing. It creates a GitHub release with generated change notes and version-pinned install instructions.

The GitHub release includes GitHub's source ZIP and tar archives. The workflow does not create an npm package, change the installed skills on users' machines, or replace an existing release.

## Retry an unpublished tag

If a run fails before publishing, fix the failure and rerun it, or use the workflow's manual **Run workflow** action on `main` with the existing tag. The CLI equivalent is:

```bash
gh workflow run release.yml --ref main -f tag=v1.0.0
```

Do not move a published version tag or reuse its name for different content. Release a new version instead. A run for an already published tag fails rather than editing that release.

## Validation

Pull requests run the repository checker and release tests. Releases run them again after checking out the tagged commit:

```bash
node scripts/check-skills.mjs
node --test scripts/release-info.test.mjs
```

The release job has `contents: write` for publishing; other jobs use read access. It uses the workflow token and needs no personal access token.
