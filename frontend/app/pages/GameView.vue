<script setup lang="ts">
  import { useGLTF, OrbitControls } from '@tresjs/cientos';
  import { TresCanvas } from '@tresjs/core';
  import { Vector3 } from 'three';
  import { degToRad } from 'three/src/math/MathUtils.js';

  // https://medium.com/@dovern42/handling-multiple-key-presses-at-once-in-vanilla-javascript-for-game-controllers-6dcacae931b7
  let pressed = {w: false, a: false, s: false, d: false};

  // https://www.renderahouse.com/blog/free-truck-3d-model
  const { state } = useGLTF('/assets/truck.glb', { draco: true }); // https://cientos.tresjs.org/api/loaders/use-gltf
  const camera = useTemplateRef('camera'); // https://vuejs.org/guide/essentials/template-refs.html
  const engineBrake = 0.003;
  let velocity = 0;

  function _update() {
    if (!state.value?.scene) return;
    if (!camera.value?.instance) return;

    if (pressed.w) velocity += 0.005;
    if (pressed.s) velocity -= 0.004;
    if (pressed.a) steer(1);
    if (pressed.d) steer(-1);

    velocity = Math.max(0, Math.min(velocity - engineBrake, 0.3));

    let forward = new Vector3();
    state.value.scene.getWorldDirection(forward);
    state.value.scene.position.addVectors(state.value.scene.position, forward.multiplyScalar(velocity));

    const pos = state.value?.scene.position.clone().add(new Vector3(0, 2, 0));
    camera.value.instance.target = pos;
    camera.value.instance.setPolarAngle(Math.PI/2.5);
  }

  function steer(dir: number) {
    if (!state.value?.scene) return;
    if (velocity === 0) return;
    state.value.scene.rotateY(degToRad(1*dir*velocity*5));
  }

  window.onkeydown = (e: KeyboardEvent) => {
    switch (e.key) {
      case 'w': pressed.w = true; break;
      case 's': pressed.s = true; break;
      case 'a': pressed.a = true; break;
      case 'd': pressed.d = true; break;
    }
  }

  window.onkeyup = (e: KeyboardEvent) => {
    switch (e.key) {
      case 'w': pressed.w = false; break;
      case 's': pressed.s = false; break;
      case 'a': pressed.a = false; break;
      case 'd': pressed.d = false; break;
    }
  }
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

    <primitive v-if="state" :object="state.scene" :rotation="[0, degToRad(90), 0]" />
  </TresCanvas>
</template>