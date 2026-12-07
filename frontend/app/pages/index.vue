<script setup lang="ts">
const name = ref('');
const maxPlayers = ref(8);

const roomCode = ref('');
</script>

<template>
  <h1>MENU</h1>
  <label>
    Name: 
    <input v-model.trim="name" />
  </label>

  <label>
    Max players: 
    <input type="number" min="2" max="16" v-model.number="maxPlayers" />
  </label>

  <button>Create room</button>

  <label>
    Code: 
    <input v-model.trim="roomCode" />
  </label>
  <button>Join room</button>
</template>