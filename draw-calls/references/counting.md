# Counting draw calls

## By pass and by object

This works with `WebGLRenderer`. three.js calls `onBeforeRender` once for each draw of an object, and `onBeforeShadow` once for each draw into a shadow map, so counting those two gives a breakdown the totals don't have.

```ts
import * as THREE from 'three';

type Pass = 'view' | 'shadow' | 'other camera';

export function countDraws(mainCamera: THREE.Camera, renderFrame: () => void) {
    const proto = THREE.Object3D.prototype;
    const { onBeforeRender, onBeforeShadow } = proto;
    const calls = new Map<string, number>();
    const note = (pass: Pass, object: THREE.Object3D) => {
        const key = `${pass}  ${object.name || object.parent?.name || object.type}`;
        calls.set(key, (calls.get(key) ?? 0) + 1);
    };
    proto.onBeforeRender = function (_renderer, _scene, camera) {
        if (!(this instanceof THREE.Scene)) note(camera === mainCamera ? 'view' : 'other camera', this);
    };
    proto.onBeforeShadow = function () {
        note('shadow', this);
    };
    try {
        renderFrame();
    } finally {
        Object.assign(proto, { onBeforeRender, onBeforeShadow });
    }
    return [...calls].sort(([, a], [, b]) => b - a);
}
```

Run it for one frame and read the top of the list:

```ts
console.table(countDraws(camera, () => renderer.render(scene, camera)));
```

An object that sets its own `onBeforeRender` is left out. Compare the sum with `renderer.info` to see whether any are. With `WebGPURenderer`, import from `three/webgpu`. The shadow map is drawn there by an ordinary render with the light's camera, so shadow draws arrive through `onBeforeRender` and are listed under "other camera".

Look for these first:

- the same object in three passes, when one would do
- many rows with the same name, which is a merge or an instance waiting to happen
- objects that are behind the camera
- one mesh with several rows in a pass, which is an array of materials

## On a page you can't edit

three.js announces every scene and renderer to its developer tools, so a script that runs before the page can collect them. This one also counts the real calls to the graphics API, which no counter inside three.js can get wrong. It was tried on a WebGL page and on a WebGPU page.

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

Load it with Playwright's `page.addInitScript({ path: 'watch.js' })`, set `window.calls = 0`, wait for one animation frame and read it. It leaves out the instanced multi-draw calls, which three.js r183 doesn't use for a `BatchedMesh`. The scenes in `window.three` can be passed to the breakdown above.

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

- Open both builds in one browser and alternate short blocks of frames, swapping which goes first.
- End every frame by waiting for the GPU: `gl.readPixels` on one pixel, or `await device.queue.onSubmittedWorkDone()`. Without that you only time JavaScript.
- Report the median of each, and in how many pairs the new build won.
