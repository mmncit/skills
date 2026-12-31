# draw-calls

A skill for three.js, WebGL and WebGPU scenes that ask the GPU to do too many small things. It finds where the draw calls come from, removes them step by step, and checks that the picture stayed the same.

A mesh costs one call for each material it carries, in each pass that draws it. That is how a crate of 12 triangles becomes 18 calls, and how a small scene gets slow.

## The ladder

| Rung | Do | Looks like |
|---|---|---|
| 1 | Skip what nobody sees | A culling sphere that holds every pose, in place of `frustumCulled = false` |
| 2 | Stop splitting one object | One mesh for the wood and one for the lettering, in place of six materials |
| 3 | Merge what never moves apart | `mergeGeometries`, one mesh per material |
| 4 | Instance what repeats | `InstancedMesh` |
| 5 | Batch what differs or moves | `BatchedMesh`, or `WEBGL_multi_draw` in raw WebGL |
| 6 | Change the picture | A list for the owner to choose from |

Most scenes stop at 3 or 4. All of them should stop when the frame time does.

## Contents

| File | What it is |
|---|---|
| `SKILL.md` | The symptoms, the counters that mislead, the ladder, measurements, and when not to use it. |
| `references/counting.md` | Counting by pass and by object, counting on a page you can't edit, frozen screenshots, and fair timing. |
| `references/techniques.md` | Code for each rung, type-checked and run, and a table of what makes objects disappear. |

## When it fires

A 3D scene that is slow with few triangles · a frame rate that falls as objects are added · hundreds of calls in `renderer.info` · a GLB that arrives as dozens of small meshes · an array of materials on one mesh · shadows, a mirror or glass that doubled a frame · `frustumCulled = false` on animated characters · "should I use InstancedMesh or BatchedMesh?" · "instancing made my objects disappear"

## When it does not

If the frame gets much faster in a small window, the GPU is busy with pixels and fewer calls will change nothing. A scene with a few hundred simple calls on a desktop has little to win, and merged code is harder to edit. Parts that are edited one at a time, overlap while transparent, or belong to a map library that manages its own tiles should stay as they are.

A lower count isn't always a faster frame, and the skill says so with a measured case: one city scene went from about 150 calls to 3 and took the same time to draw. Multiply the calls by what one of them costs before you start.

## Siblings

| What you are looking at | Skill |
|---|---|
| Proving the scene still works by using it | [proof-of-done](../proof-of-done/) |
| Checking the numbers in the pull request | [fact-check](../fact-check/) |
| Models and materials that nothing uses any more | [code-cleanup](../code-cleanup/) |

## Credit

Based on Dan Greenheck's [Draw calls: the silent killer](https://threejsroadmap.com/blog/draw-calls-the-silent-killer), restated in this repository's own words. The article supplies the core techniques, the total to read from `renderer.info`, and the idea of aiming for about 100 calls. The breakdown by pass, the WebGPU counter, the culling rung, the picture check, the measurements and the table of disappearing objects were added here.
