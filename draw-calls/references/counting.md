# Counting draw calls

## By pass and by object

three.js calls `onBeforeRender` for each draw of an object, and `onBeforeShadow` for each draw into a shadow map, so counting those two gives a breakdown the totals don't have. It was run on both renderers. On WebGPU, ten boxes with shadows came out as 10 in the view, 10 in the shadow map and 1 for the output pass, and `drawCalls` said 21.

```ts
import * as THREE from 'three';

type Pass = 'view' | 'shadow' | 'other camera';

export function countDraws(mainCamera: THREE.Camera, renderFrame: () => void) {
    const proto = THREE.Object3D.prototype;
    const { onBeforeRender, onBeforeShadow, onAfterShadow } = proto;
    const calls = new Map<string, number>();
    let inShadow = false;
    const note = (pass: Pass, object: THREE.Object3D) => {
        const key = `${pass}  ${object.name || object.parent?.name || object.type}`;
        calls.set(key, (calls.get(key) ?? 0) + 1);
    };
    proto.onBeforeShadow = function () {
        inShadow = true;
        note('shadow', this);
    };
    proto.onAfterShadow = function () {
        inShadow = false;
    };
    proto.onBeforeRender = function (_renderer, _scene, camera) {
        if (inShadow || this instanceof THREE.Scene) return;
        note(camera === mainCamera ? 'view' : 'other camera', this);
    };
    try {
        renderFrame();
    } finally {
        Object.assign(proto, { onBeforeRender, onBeforeShadow, onAfterShadow });
    }
    return [...calls].sort(([, a], [, b]) => b - a);
}
```

Run it for one frame and read the top of the list:

```ts
console.table(countDraws(camera, () => renderer.render(scene, camera)));
```

The sum can fall short of the real number. A `BatchedMesh`, or any object with an `onBeforeRender` of its own, is left out. A transparent, double-sided material with `forceSinglePass = false` draws twice and is counted once. Compare the sum with `renderer.info`. `WebGPURenderer` draws the shadow map once per animation frame, so count inside the animation loop there.

Look for these first:

- the same object in three passes, when one would do
- one name with a high count, which is a merge or an instance waiting to happen
- objects that are behind the camera
- a single mesh with a count of six, which is an array of materials

## On a page you can't edit

three.js announces every scene and renderer to its developer tools, so a script that runs before the page can collect them. This one also counts the calls to the graphics API itself. It was tried on a WebGL page and on a WebGPU page.

```js
window.__THREE_DEVTOOLS__ = new EventTarget();
window.three = [];
window.__THREE_DEVTOOLS__.addEventListener('observe', (e) => window.three.push(e.detail));

window.calls = 0;
const count = (proto, names) => {
    for (const name of names) {
        const draw = proto?.[name];
        if (!draw) continue;
        proto[name] = function (...args) {
            window.calls++;
            return draw.apply(this, args);
        };
    }
};
const gl = window.WebGL2RenderingContext?.prototype;
count(gl, ['drawArrays', 'drawElements', 'drawRangeElements', 'drawArraysInstanced', 'drawElementsInstanced']);
for (const pass of [window.GPURenderPassEncoder, window.GPURenderBundleEncoder]) {
    count(pass?.prototype, ['draw', 'drawIndexed', 'drawIndirect', 'drawIndexedIndirect']);
}
const getExtension = gl?.getExtension;
if (gl) {
    gl.getExtension = function (name) {
        const extension = getExtension.call(this, name);
        if (name === 'WEBGL_multi_draw' && extension && !Object.hasOwn(extension, 'multiDrawElementsWEBGL')) {
            count(extension, ['multiDrawArraysWEBGL', 'multiDrawElementsWEBGL']);
        }
        return extension;
    };
}
```

Load it with Playwright's `page.addInitScript({ path: 'watch.js' })`, set `window.calls = 0`, wait for one animation frame and read it. It leaves out the instanced multi-draw calls, which three.js r183 doesn't use for a `BatchedMesh`. Draws recorded in a WebGPU render bundle are counted when they're recorded and not each time the bundle is replayed.

A frame has more calls than objects. Post-processing adds a full-screen draw per effect, and those are not yours to merge.

## A picture that holds still

Two screenshots of a moving scene always differ. Freeze time and chance before the page loads, then step the clock by hand, and the old and new builds draw the same moment.

```js
let now = 5000;
let seed = 1;
performance.now = () => now;
Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const waiting = [];
window.requestAnimationFrame = (callback) => waiting.push(callback);
window.step = (ms) => {
    now += ms;
    for (const callback of waiting.splice(0)) callback(now);
};
```

A page that needs animation frames to finish loading has to get them, so pass the real frames through with the time held at 5000 until it's ready.

Then:

1. Take the old build twice. The difference between those two is the noise.
2. Compare old and new. Anything above the noise is yours.
3. Turn the camera a full circle, and visit anything you merged. Culling mistakes show at the edge of the view, where nobody was looking.
4. Hide the buttons and labels first. CSS animations keep running on the real clock.

## Fair timing

A laptop that is also doing something else can drift by more than the change you're measuring.

- Open one page at a time, in a fresh browser, and swap which build goes first. Two heavy pages open at once slowed whichever came first from 2 ms a frame to about 100, and made two builds look equally slow.
- End every frame by waiting for the GPU: `gl.readPixels` on one pixel, or `await device.queue.onSubmittedWorkDone()`. Without that you only time JavaScript.
- Drop the first few frames, then report the median of at least five runs with the range. If the ranges overlap, say there was no difference.
