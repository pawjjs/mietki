<script setup lang="ts">
import { OrbitControls, useGLTF } from '@tresjs/cientos';
import { TresCanvas } from '@tresjs/core';
import { Box3, type Mesh, Vector3 } from 'three';
import { OBB } from 'three/examples/jsm/Addons.js';
import { degToRad } from 'three/src/math/MathUtils.js';

// https://medium.com/@dovern42/handling-multiple-key-presses-at-once-in-vanilla-javascript-for-game-controllers-6dcacae931b7
let pressed = { w: false, a: false, s: false, d: false };

// https://www.renderahouse.com/blog/free-truck-3d-model
const { state } = useGLTF('/assets/truck.glb', { draco: true }); // https://cientos.tresjs.org/api/loaders/use-gltf
const camera = useTemplateRef('camera'); // https://vuejs.org/guide/essentials/template-refs.html
const engineBrakeMult = 0.98;
let velocity = 0;

let barrier = shallowRef<Mesh | null>(null);
let init = false;
let barrierBbox: Box3 | null = null;
let halfTruckSize: Vector3 | null = null;
let truckOBB: OBB | null = null;

function _update() {
    if (!state.value?.scene) return;
    if (!camera.value?.instance) return;
    if (!barrier.value) return;

    if (pressed.w) velocity += 0.005;
    if (pressed.s) velocity -= 0.004;
    if (pressed.a) steer(1);
    if (pressed.d) steer(-1);

    velocity = Math.max(-0.1, Math.min(velocity, 0.3));
    if (!pressed.w && !pressed.s) velocity *= engineBrakeMult;

    state.value.scene.updateMatrixWorld(true);

    // https://stackoverflow.com/questions/15492857
    if (!init) {
        init = true;
        let truckSize = new Vector3();
        new Box3().setFromObject(state.value.scene).getSize(truckSize);
        halfTruckSize = truckSize.clone().divideScalar(2);
        truckOBB = new OBB();
        barrierBbox = new Box3().setFromObject(barrier.value);
    }

    let forward = new Vector3();
    state.value.scene.getWorldDirection(forward);
    state.value.scene.position.addVectors(
        state.value.scene.position,
        forward.multiplyScalar(velocity),
    );

    if (truckOBB && halfTruckSize && barrierBbox) {
        truckOBB.center.copy(state.value.scene.position);
        truckOBB.center.y += halfTruckSize.y;
        truckOBB.halfSize.copy(halfTruckSize);
        truckOBB.rotation.setFromMatrix4(state.value.scene.matrixWorld);

        if (truckOBB.intersectsBox3(barrierBbox)) {
            state.value.scene.position.addScaledVector(forward, -1);
            velocity = 0;
        }
    }

    const pos = state.value?.scene.position.clone().add(new Vector3(0, 2, 0));
    camera.value.instance.target = pos;
    camera.value.instance.setPolarAngle(Math.PI / 2.5);
}

function steer(dir: number) {
    if (!state.value?.scene) return;
    if (velocity === 0) return;
    state.value.scene.rotateY(degToRad(dir * velocity * 5));
}

window.onkeydown = (e: KeyboardEvent) => {
    switch (e.key) {
        case 'w':
            pressed.w = true;
            break;
        case 's':
            pressed.s = true;
            break;
        case 'a':
            pressed.a = true;
            break;
        case 'd':
            pressed.d = true;
            break;
    }
};

window.onkeyup = (e: KeyboardEvent) => {
    switch (e.key) {
        case 'w':
            pressed.w = false;
            break;
        case 's':
            pressed.s = false;
            break;
        case 'a':
            pressed.a = false;
            break;
        case 'd':
            pressed.d = false;
            break;
    }
};
</script>

<!-- https://docs.tresjs.org/getting-started/your-first-scene -->
<template>
  <TresCanvas
    clear-color="#82DBC5"
    window-size
    @loop="_update"
  >
    <TresPerspectiveCamera/>
    <!-- https://threejs.org/docs/#OrbitControls -->
    <OrbitControls ref="camera"
      :enable-damping="true"
      :enable-pan="false"
      :min-distance="7"
      :max-distance="10"
      :max-polar-angle="Math.PI/2"
      :min-polar-angle="Math.PI/4"
    />

    <TresGridHelper :args="[200, 200]"/>
    <TresAmbientLight :intensity="1.5" />

    <primitive v-if="state" :object="state.scene" />

    <TresMesh ref="barrier" :position="[5, 0.5, 0]" :visible="false">
      <TresBoxGeometry :args="[2.5, 1, 1]"/>
      <TresMeshBasicMaterial :color="0x00000000" />
    </TresMesh>
    <TresMesh :position="[4, 0.5, 0]">
      <TresBoxGeometry :args="[0.5, 1, 1]"/>
      <TresMeshBasicMaterial :color="0xff0000" />
    </TresMesh>
    <TresMesh :position="[4.5, 0.5, 0]">
      <TresBoxGeometry :args="[0.5, 1, 1]"/>
      <TresMeshBasicMaterial :color="0xffffff" />
    </TresMesh>
    <TresMesh :position="[5, 0.5, 0]">
      <TresBoxGeometry :args="[0.5, 1, 1]"/>
      <TresMeshBasicMaterial :color="0xff0000" />
    </TresMesh>
    <TresMesh :position="[5.5, 0.5, 0]">
      <TresBoxGeometry :args="[0.5, 1, 1]"/>
      <TresMeshBasicMaterial :color="0xffffff" />
    </TresMesh>
    <TresMesh :position="[6, 0.5, 0]">
      <TresBoxGeometry :args="[0.5, 1, 1]"/>
      <TresMeshBasicMaterial :color="0xff0000" />
    </TresMesh>
  </TresCanvas>
</template>