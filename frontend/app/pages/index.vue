<script setup lang="ts">
import { createRoom } from '~/api/rooms';
import type { Room } from '~/types/room';

const name = ref('');
const maxPlayers = ref(8);
const loading = ref(false);
const errorMessage = ref('');
const currentRoom = useState<Room | null>('currentRoom', () => null);

async function handleCreateRoom() {
    loading.value = true;
    errorMessage.value = '';

    try {
        const room = await createRoom({
            name: name.value,
            maxPlayers: maxPlayers.value,
        });
        currentRoom.value = room;
        await navigateTo(`/lobby/${room.id}`);
    } catch (e) {
        if (
            e &&
            typeof e === 'object' &&
            'data' in e &&
            e.data !== null &&
            typeof e.data === 'object' &&
            'error' in e.data &&
            typeof e.data.error === 'string'
        ) {
            errorMessage.value = e.data.error;
        } else {
            errorMessage.value = 'Failed to create room';
        }
    } finally {
        loading.value = false;
    }
}
</script>

<template>
  <h1>MENU</h1>
  <form @submit.prevent="handleCreateRoom">
  <label>
    Name: 
    <input v-model.trim="name" />
  </label>

  <label>
    Max players: 
    <input type="number" min="2" max="16" v-model.number="maxPlayers" />
  </label>

  <button :disabled='loading' type="submit">Create room</button>
  </form>
  <p v-if="errorMessage">{{ errorMessage }}</p>
</template>