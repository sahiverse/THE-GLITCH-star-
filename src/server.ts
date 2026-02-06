// Helper: Calculate Winner based on your rules
const determineWinner = (votes: Record<string, number>): string | null => {
    const entries = Object.entries(votes);
    if (entries.length === 0) return null; // No one voted

    // Sort by count descending
    entries.sort((a, b) => b[1] - a[1]);

    const maxVotes = entries[0][1];
    // Find all options that tied for first place
    const winners = entries.filter(entry => entry[1] === maxVotes).map(e => e[0]);

    // Randomly pick one of the tied winners
    const randomIndex = Math.floor(Math.random() * winners.length);
    return winners[randomIndex];
};

import express from 'express';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';
import { RoomManager } from './RoomManager';
import { GamePhase, Player, RoomState } from './types';

const app = express();
const server = createServer(app);
const io = new SocketIOServer(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const roomManager = new RoomManager();

// 🎮 Core Game Event Handlers
io.on('connection', (socket) => {
  console.log(`👾 Player connected: ${socket.id}`);

  // Handle room creation
  socket.on('create-room', ({ playerName, roomName }) => {
    try {
      if (roomManager.isNameTaken(roomName)) {
        socket.emit('room-error', { message: 'Room name already taken!' });
        return;
      }

      const host: Player = {
        id: socket.id,
        username: playerName,
        avatar: '',
        isHost: true,
        isReady: false
      };

      const roomState = roomManager.createRoom(roomName, host);
      socket.join(roomState.code);
      socket.emit('room-created', { roomCode: roomState.code });
      console.log(`🏠️ Room created: ${roomState.code} by ${playerName}`);
    } catch (error) {
      console.error('❌ Error creating room:', error);
      socket.emit('room-error', { message: 'Failed to create room' });
    }
  });

  // Handle room joining
  socket.on('join-room', ({ playerName, roomCode }) => {
    try {
      const room = roomManager.getRoom(roomCode);
      
      if (!room) {
        socket.emit('room-error', { message: 'Room not found!' });
        return;
      }

      if (room.phase !== 'ROOM') {
        socket.emit('room-error', { message: 'Game already in progress!' });
        return;
      }

      const player: Player = {
        id: socket.id,
        username: playerName,
        avatar: '',
        isHost: false,
        isReady: false
      };

      room.players.push(player);
      roomManager.updateRoom(room);
      socket.join(room.code);
      socket.emit('room-joined', { room, player });
      console.log(`🎮 Player ${playerName} joined room: ${room.code}`);
    } catch (error) {
      console.error('❌ Error joining room:', error);
      socket.emit('room-error', { message: 'Failed to join room' });
    }
  });

  // Handle player ready status
  socket.on('player-ready', () => {
    try {
      const room = roomManager.getRoomByPlayerId(socket.id);
      if (room) {
        const player = room.players.find(p => p.id === socket.id);
        if (player) {
          player.isReady = true;
          roomManager.updateRoom(room);
          
          // Broadcast updated player list to all players in room
          io.to(room.code).emit('update-players', room.players);
          console.log(`✅ Player ${player.username} is ready!`);
                room.settings.topic = winner;
                
                // Reset and Start Game
                room.phase = 'GAME_ACTIVE';
                io.to(roomCode).emit('game-start', { 
                    category: room.settings.category, 
                    topic: room.settings.topic 
                });
            }
        }
    });
});