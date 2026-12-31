---
name: draw-calls
description: "Find and cut the draw calls in a three.js, WebGL or WebGPU scene without changing the picture. Use this skill when a 3D scene is slow with few triangles, when frame rate falls as objects are added, when `renderer.info.render.calls` is in the hundreds, when many meshes share one look, when a model arrives from Blender or a GLB as dozens of small meshes, when a mesh has an array of materials, when shadows, a mirror or glass doubled the cost of a frame, when `frustumCulled = false` is set on animated characters, or when someone says 'reduce draw calls', 'why is my three.js scene slow', 'should I use InstancedMesh or BatchedMesh', 'merge these geometries', 'too many meshes', 'the scene stutters on a phone', 'instancing made objects disappear'. Shows how to count calls per pass and per object, gives a six-rung ladder from skipping what nobody sees to batching what moves, and lists the traps that make objects vanish. Not for a scene limited by pixels, triangles or shader cost, where fewer calls change nothing."
---

# Draw calls

Every time a program tells the GPU "draw this now", that is a draw call. A mesh normally costs one for each material it carries, in each pass that draws it, however few triangles it has. A wooden crate with six materials, a shadow and a reflection is 12 triangles and 18 calls.

So count first, by pass and by object. Remove the calls for things nobody sees, then fold the rest together, and compare the picture as well as the number after every step.

Based on Dan Greenheck's [Draw calls: the silent killer](https://threejsroadmap.com/blog/draw-calls-the-silent-killer). The breakdown by pass, the culling rung and the traps were added after using it on three finished scenes.

## Two symptoms, and one that says stop

- The frame time grows with the number of objects and hardly changes when the window gets smaller. The CPU is the slow side.
- The scene has far more calls than things you could name in it. Ten signs should not be fifty calls.
- Stop if the frame gets much faster in a small window (the cost is pixels) or with fewer triangles (the cost is geometry). Fewer calls won't help either one.

Don't guess which it is. Time `render()` alone, then the whole frame including a wait for the GPU, as `references/counting.md` shows. When `render()` is a sliver of the frame, the calls are not what you're waiting for.

## Count before changing anything

three.js keeps a counter, and it has two surprises.

| Renderer | Read | Watch out for |
|---|---|---|
| `WebGLRenderer` | `info.render.calls` | Up to r184 it resets itself after the shadow pass, so shadow draws are missing. Ten boxes with shadows report 10 and issue 20. From r185 on it says 20. |
| `WebGPURenderer` | `info.render.drawCalls` | `info.render.calls` also exists there. It counts `render()` calls since the page opened. The draw count resets once per turn of the renderer's own animation loop, so it's wrong for a `render()` outside it. |

```ts
renderer.info.autoReset = false;

function frame() {
    renderer.info.reset();
    renderer.render(scene, camera);
    report(renderer.info.render);
}
```

Reset it by hand like this and both are right. Then multiply before you go on. A plain crate cost about 1 microsecond a call with `WebGLRenderer` and 2 to 3 with `WebGPURenderer`, on one laptop, and more when the laptop was busy. At that price 150 calls come to less than half a millisecond, and 5,000 to between 5 and 15, out of the 16.7 a frame has at 60 a second. Expect a skinned character to cost more than a crate and a phone more than a laptop, and measure your own price: draw the same thing N times separately and once as an instance, and divide.

The total says there may be a problem. Only a breakdown says whose. `references/counting.md` has a counter that groups calls by pass and by object, works on a page you can't edit, and shows how to compare frame times and pictures fairly.

Write three things down before the first edit: calls, milliseconds per frame, and a screenshot with the clock frozen.

## The ladder

Climb from the top and measure after each rung. Most scenes should stop at rung 3 or 4. Stop anywhere the frame time stops moving.

| Rung | Do | When |
|---|---|---|
| 1 | Skip what nobody sees | Always look here first |
| 2 | Stop splitting one object | A mesh has an array of materials |
| 3 | Merge | Parts share a material and never move apart |
| 4 | Instance | One geometry and material, many places |
| 5 | Batch | One material, different shapes, or parts that move on their own |
| 6 | Change the picture | Only with the owner's yes |

Code for every rung, with the ways each one breaks, is in `references/techniques.md`.

### 1. Skip what nobody sees

three.js already skips a mesh that a pass can't see, whether that pass is the main view, a mirror or a light's shadow map, unless someone set `frustumCulled = false`. That line is common on animated characters, because a skinned mesh is culled by a sphere measured in one pose, and a raised arm outside it makes the whole character blink. Turning culling off cures the blink and draws every animal behind the camera, in the main view, the mirror and the shadow map. Give the mesh a sphere that holds all of its poses instead.

Then look at the passes. Does that small prop need to cast a shadow? Does the mirror need the pebbles? Each answer of no removes a call per object. If the answer would be visible, it belongs on rung 6.

### 2. Stop splitting one object

An array of materials is one call per group, so a box with six materials is six calls even when all six are the same object. Give the odd face its own mesh and let the rest be one.

### 3. Merge what never moves apart

`mergeGeometries` turns the parts that share a material into one mesh. It fits signs, furniture, a building's trim, and most models that arrive as twenty small pieces. The merged mesh is culled as a whole, so merge what stands together and not the entire map.

### 4. Instance what repeats

`InstancedMesh` draws one geometry in a thousand places with one call. It is the right answer for trees, rocks, bolts and crowds.

### 5. Batch what differs or moves

`BatchedMesh` holds many shapes with one material, and each instance keeps its own matrix, visibility and ray hits. It is the answer for a machine that comes apart, or debris.

It has a cost too. By default it sorts and culls its parts again in every pass and uploads the result. With a few dozen parts that are always in view, set `sortObjects` and `perObjectFrustumCulled` to false. It also looks up every corner's part in a texture, in each pass, so a few detailed parts gain nothing. A toy car in 49 parts went from about 150 calls to 13 and wasn't reliably faster: it won a round of 6 runs and lost a round of 12. A thousand simple parts took half the time.

Know what it saves. On WebGL it is one multi-draw call, which the browser's graphics layer unrolls into ordinary draws: JavaScript gets cheaper and the GPU does the same work. Firefox has no multi-draw, so three.js loops there. `WebGPURenderer` loops as well. Newer releases (seen in r187) join neighbours of the same shape.

### 6. Change the picture

Fewer tree species, one atlas instead of forty textures, no reflection of the grass. These can save the most, and they are design decisions. List them with the calls each would save and let the owner choose.

Level of detail is not on this ladder. It swaps a mesh for a lighter one, so it saves triangles and leaves the number of calls alone.

## What it bought, measured

Three.js r186 with `WebGLRenderer`, in Chrome on one laptop, 900 by 600. Each number is the middle of six runs in fresh browsers. Read the pattern, not the milliseconds.

| Scene | Calls | CPU ms | Whole frame ms |
|---|---|---|---|
| 1,000 crates, a separate material each | 995 | 1.4 | 2.5 |
| 1,000 crates, one shared material | 995 | 0.6 | 1.6 |
| The same with shadows | 1,995 | 1.1 | 2.3 |
| 1,000 crates, an array of six materials each | 5,970 | 1.9 | 3.9 |
| 1,000 crates, merged or instanced | 1 | under 0.1 | 0.6 |
| 1,000 moving objects of three shapes | 995 | 0.8 | 2.5 |
| The same in a `BatchedMesh` | 1 | 0.2 | 1.3 |

Sharing a material is worth doing and removes no calls. It only makes merging and batching possible.

## After every rung

1. Count again, by pass.
2. Compare the picture with the frozen screenshot, pixel by pixel. Unit tests don't notice a missing object. On one of the scenes behind this skill, a merge made the main prop vanish from the player's hand while all 556 tests passed.
3. Time old and new, one page at a time. A lower count is not a faster frame. A city scene here went from about 150 calls to 3 with an identical picture and wasn't reliably faster, because 150 simple calls had cost almost nothing. When that happens, keep the simpler code.

Report the calls and the milliseconds together, also when the milliseconds didn't move.

## Where to go next

- `references/counting.md`: counting by pass and object, counting on a page you can't edit, frozen screenshots, fair timing.
- `references/techniques.md`: before and after code for each rung, and a table of what makes objects disappear.
- Proving the scene still works by playing it is `proof-of-done`.
- Checking the numbers in the pull request is `fact-check`.
- Removing models and materials nothing uses any more is `code-cleanup`.

## When NOT to use it

- The GPU is the slow side. If a smaller window makes the frame much faster, look at pixel ratio, overdraw, post-processing and shader cost.
- The scene is already cheap. Under a few hundred simple calls on a desktop there is little to win, and merged code is harder to edit than separate meshes.
- The objects are edited, hidden or picked one at a time in an editor. Merging throws away the parts, and rebuilding the merge on each edit can cost more than it saved. Batch them or leave them.
- The parts are transparent and overlap. Merged triangles draw in a fixed order, so they stop sorting against each other.
- The calls come from a library that manages its own tiles, such as a map. Change its settings, not its meshes.
- The merge would need every texture in one atlas. That is an asset project with its own bleeding and mipmap problems. Do it because the measurements demand it.
