<script setup lang="ts">
import { createRoom } from '~/api/rooms';
import type { Room } from '~/types/room';

const name = ref('');
const nameError = computed(() => {
    const value = name.value;

    if (!value) {
        return 'Name is required';
    }
    if (value.length > 80) {
        return 'Name max length is 80 characters';
    }

    return '';
});
const maxPlayers = ref(8);
const maxPlayersError = computed(() => {
    const value = maxPlayers.value;

    if (!Number.isInteger(value)) {
        return 'Value must be an integer';
    }
    if (value < 2 || value > 16) {
        return 'Value must be between 2 and 16';
    }

    return '';
});
const loading = ref(false);
const errorMessage = ref('');
const currentRoom = useState<Room | null>('currentRoom', () => null);

const touched = ref(false);

async function handleCreateRoom() {
    touched.value = true;
    if (nameError.value || maxPlayersError.value) return;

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
  <h2><a href="GameView">Gra testowa</a></h2>
  <form @submit.prevent="handleCreateRoom" novalidate>
  <label>
    Name:
    <input v-model.trim="name" />
  </label>
  <p v-if="touched && nameError">{{ nameError }}</p>

  <label>
    Max players:
    <input type="number" min="2" max="16" v-model.number="maxPlayers" />
  </label>
  <p v-if="touched && maxPlayersError">{{ maxPlayersError }}</p>

  <button :disabled='loading' type="submit">Create room</button>
  </form>
  <p v-if="errorMessage">{{ errorMessage }}</p>
</template>