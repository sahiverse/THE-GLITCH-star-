import { v4 as uuidv4 } from 'uuid';
import { GamePhase, Player, RoomState } from './types';

export class RoomManager {
  private rooms = new Map<string, RoomState>();

  // Generate unique 4-character room code using UUID for better uniqueness
  generateCode(): string {
    return uuidv4().substring(0, 8).toUpperCase();
  }

  // Check if room name is already taken
  isNameTaken(name: string): boolean {
    return Array.from(this.rooms.values()).some(room => 
      room.name.toLowerCase() === name.toLowerCase()
    );
  }

  // Create new room
  createRoom(name: string, host: Player): RoomState {
    const code = this.generateCode();
    const newRoom: RoomState = {
      code,
      name: name.trim(),
      phase: 'ROOM',
      players: [host],
      votes: {},
      settings: { category: null, topic: null }
    };
    
    this.rooms.set(code, newRoom);
    return newRoom;
  }

  // Get room by code
  getRoom(code: string): RoomState | undefined {
    return this.rooms.get(code);
  }

  // Get room by player ID
  getRoomByPlayerId(playerId: string): RoomState | undefined {
    return Array.from(this.rooms.values()).find(room => 
      room.players.some(p => p.id === playerId)
    );
  }

  // Update room state
  updateRoom(room: RoomState): void {
    this.rooms.set(room.code, room);
  }

  // Delete room
  deleteRoom(code: string): void {
    this.rooms.delete(code);
  }

  // Get all rooms
  getAllRooms(): RoomState[] {
    return Array.from(this.rooms.values());
  }
}