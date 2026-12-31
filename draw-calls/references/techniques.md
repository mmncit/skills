# Techniques

Every sample here was type-checked and run with three.js r183 and r186. The numbers in the text are from those runs.

## 1. Skip what nobody sees

A skinned mesh is culled by a sphere, and three.js measures it once, in whatever pose the mesh has at that moment. This function plays each clip, collects how far the character really reaches, and gives every mesh one sphere that holds all of it.

```ts
import * as THREE from 'three';

export function cullAsOne(model: THREE.Object3D, clips: THREE.AnimationClip[], steps = 12) {
    const mixer = new THREE.AnimationMixer(model);
    const reach = new THREE.Box3();
    const skinned: THREE.SkinnedMesh[] = [];
    model.traverse((o) => {
        if (o instanceof THREE.SkinnedMesh) skinned.push(o);
    });
    for (const clip of clips) {
        const action = mixer.clipAction(clip).play();
        for (let i = 0; i < steps; i++) {
            mixer.setTime((clip.duration * i * 0.999) / (steps - 1));
            model.updateMatrixWorld(true);
            for (const mesh of skinned) {
                mesh.computeBoundingBox();
                reach.union(mesh.boundingBox!.clone().applyMatrix4(mesh.matrixWorld));
            }
        }
        action.stop();
    }
    mixer.uncacheRoot(model);
    model.updateMatrixWorld(true);
    const whole = reach.getBoundingSphere(new THREE.Sphere());
    for (const mesh of skinned) {
        mesh.boundingSphere = whole.clone().applyMatrix4(mesh.matrixWorld.clone().invert());
        mesh.frustumCulled = true;
    }
}
```

With an arm that swings into view, the sphere from the rest pose dropped the mesh (0 calls while the arm was on screen). The sphere from all poses kept it, and still skipped the mesh when it was far away.

It leaves the model in the pose it found. Bones that your own code moves aren't in any clip, so add a margin for them. A scene with many copies can compute the sphere once per model.

## 2. Stop splitting one object

Before and after, for a sign with one lettered side:

```ts
import * as THREE from 'three';

export function signBefore(wood: THREE.Material, lettering: THREE.Material) {
    return new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.5, 0.05), [wood, wood, wood, wood, lettering, wood]);
}

export function signAfter(wood: THREE.Material, lettering: THREE.Material) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.5, 0.05), wood);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.5), lettering);
    face.position.z = 0.026;
    plank.add(face);
    return plank;
}
```

6 calls became 2, with no pixel changed.

## 3. Merge what never moves apart

```ts
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function mergeByMaterial(meshes: THREE.Mesh<THREE.BufferGeometry, THREE.Material>[], frame: THREE.Object3D) {
    frame.updateWorldMatrix(true, true);
    const toFrame = frame.matrixWorld.clone().invert();
    const alike = Map.groupBy(meshes, ({ material, castShadow, receiveShadow }) => `${material.uuid} ${castShadow} ${receiveShadow}`);
    const merged = [...alike.values()].map((parts) => {
        const [{ material, castShadow, receiveShadow }] = parts;
        if (Array.isArray(material)) throw new Error('Split a mesh that has several materials before merging it');
        const shared = Object.keys(parts[0].geometry.attributes).filter((name) => parts.every((part) => part.geometry.hasAttribute(name)));
        const baked = parts.map((part) => {
            const place = toFrame.clone().multiply(part.matrixWorld);
            if (place.determinant() < 0) throw new Error(`${part.name} is mirrored, and would be merged inside out`);
            const geometry = part.geometry.clone().applyMatrix4(place);
            for (const name of Object.keys(geometry.attributes)) if (!shared.includes(name)) geometry.deleteAttribute(name);
            return geometry;
        });
        const geometry = mergeGeometries(baked);
        if (!geometry) throw new Error(`Could not merge the ${parts.length} parts made of ${material.name}`);
        return Object.assign(new THREE.Mesh(geometry, material), { castShadow, receiveShadow });
    });
    for (const mesh of meshes) mesh.removeFromParent();
    frame.add(...merged);
    return merged;
}
```

Eight planks of two materials went from 16 calls to 4, shadows included.

The function refuses two kinds of part that would go wrong without a sound. A mesh with an array of materials disappears, because the merged geometry has no groups. A mirrored part, with a negative scale, comes out inside out. Parts that cast shadows are kept apart from those that don't.

One detail cost real time to learn. The function removes the old parts itself, after it has read their positions. Written as `group.clear().add(...merge(parts))`, JavaScript clears the group first, the parts lose their parents, and they are merged in the wrong place. And `mergeGeometries` returns `null` when the parts don't match. The crash that follows complains about `morphAttributes` and names nothing useful, so the function throws its own error first.

`Map.groupBy` needs a 2024 browser or Node 21. Fill a `Map` by hand for older ones.

## 4. Instance what repeats

```ts
import * as THREE from 'three';

export function plant(tree: THREE.BufferGeometry, bark: THREE.Material, spots: THREE.Matrix4[]) {
    const forest = new THREE.InstancedMesh(tree, bark, spots.length);
    spots.forEach((spot, i) => forest.setMatrixAt(i, spot));
    forest.computeBoundingSphere();
    return forest;
}

export function move(forest: THREE.InstancedMesh, i: number, spot: THREE.Matrix4) {
    forest.setMatrixAt(i, spot);
    forest.instanceMatrix.needsUpdate = true;
    forest.computeBoundingSphere();
}
```

`InstancedMesh` remembers one sphere around all of its instances. It is measured on the first draw and not again, so after moving an instance the whole set can stay hidden until `computeBoundingSphere()` runs. Split a wide forest into a few regions, or every tree is drawn whenever one is in view.

## 5. Batch what differs or moves

```ts
import * as THREE from 'three';

interface Part {
    geometry: THREE.BufferGeometry;
    position: THREE.Vector3;
    quaternion: THREE.Quaternion;
}

const FULL_SIZE = new THREE.Vector3(1, 1, 1);

export function batchParts(parts: Part[], material: THREE.Material) {
    const total = (size: (geometry: THREE.BufferGeometry) => number) => parts.reduce((sum, part) => sum + size(part.geometry), 0);
    const batch = new THREE.BatchedMesh(
        parts.length,
        total((g) => g.getAttribute('position').count),
        total((g) => g.getIndex()?.count ?? 0),
        material,
    );
    batch.frustumCulled = false;
    batch.perObjectFrustumCulled = false;
    batch.sortObjects = false;
    const ids = parts.map((part) => batch.addInstance(batch.addGeometry(part.geometry)));
    const pose = new THREE.Matrix4();
    return {
        batch,
        update() {
            parts.forEach((part, i) => batch.setMatrixAt(ids[i], pose.compose(part.position, part.quaternion, FULL_SIZE)));
        },
        partAt: (hit: THREE.Intersection) => parts[ids.indexOf(hit.batchId!)],
    };
}
```

Call `update()` before each render. The batch also keeps one sphere around everything, measured once. When parts can fly out of it, set `frustumCulled = false` on the batch, which turns off only that outer check.

The other two switches are about size. A batch sorts its parts and skips the ones out of view, again in every pass, and uploads the new order each time. That pays off with hundreds of parts and many out of view. With 49 parts, all in view, it ate most of what the batch had saved in JavaScript.

A batch suits many simple parts. In a test with shadows, 1,000 small spheres went from 4.5 ms a frame to 2.3. With 49 spheres the saving was half a millisecond while they were coarse, and close to nothing once they had 230,000 corners between them, because every corner looks up its part's position in a texture.

Every geometry in a batch needs the same attributes, and all of them or none need an index.

In raw WebGL the same thing is the `WEBGL_multi_draw` extension. A shader that starts with `#extension GL_ANGLE_multi_draw : require` can read `gl_DrawID`, which is the position in the list, and look up a value for that range in a uniform array. `gl_DrawID` is 0 in an ordinary draw. Keep a loop of single draws for Firefox, and a test that compares the two pictures.

## 6. Change the picture

Write these down as a list for the owner, each with the calls it would save:

- fewer variants of a tree or a rock
- one atlas, or a `DataArrayTexture` when all images have the same size, so that more meshes can share a material
- no shadow from small props, no reflection of the ground cover
- one glass object fewer: the first one makes three.js draw every opaque object a second time. Ten boxes were 10 calls, and 21 with one pane of glass.

## When something disappears

| What you see | Likely cause |
|---|---|
| Merged parts are gone, or sit at the origin | Their positions were read after they left their parent |
| "Cannot read properties of null (reading 'morphAttributes')" | `mergeGeometries` returned `null`: different attributes, or only some parts have an index |
| Moved instances are invisible until the camera turns | The old bounding sphere. Call `computeBoundingSphere()` |
| A batch vanishes once its parts fly apart | The batch's own sphere. Set `frustumCulled = false` on it |
| A character blinks at the edge of the screen | A sphere from one pose |
| Glass or leaves layer wrongly after a merge | Transparent triangles no longer sort. Keep them separate |
| A click hits the batch and not the part | Use `instanceId` or `batchId` from the hit |
