<script setup lang="ts">
import type { Room } from '~/types/room';

const currentRoom = useState<Room | null>('currentRoom', () => null);
</script>

<template>
  <h1>Room name: {{ currentRoom?.name }}, Max players: {{ currentRoom?.maxPlayers }}</h1>
  <NuxtLink to="/">Back to menu</NuxtLink>
</template>