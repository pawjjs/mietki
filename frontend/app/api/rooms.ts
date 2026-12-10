import type { CreateRoomInput, Room } from '~/types/room';

export async function createRoom(input: CreateRoomInput) {
    return await $fetch<Room>('/api/rooms', { method: 'POST', body: input });
}
