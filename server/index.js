require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
const server = http.createServer(app);

// Configure CORS
app.use(cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true
}));

const io = new Server(server, {
    cors: {
        origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
        methods: ['GET', 'POST'],
        credentials: true
    }
});

// Store active game rooms
const rooms = new Map();

// Helper function to generate room code
function generateRoomCode() {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
}

// Helper function to check for winner
function checkWinner(board) {
    const winningCombinations = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8], // Horizontal
        [0, 3, 6], [1, 4, 7], [2, 5, 8], // Vertical
        [0, 4, 8], [2, 4, 6]             // Diagonal
    ];

    for (let combo of winningCombinations) {
        const [a, b, c] = combo;
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            return { winner: board[a], line: combo };
        }
    }

    // Check for draw
    if (!board.includes(null)) {
        return { winner: 'Draw', line: null };
    }

    return null;
}

// Socket.IO connection handling
io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // Create a new game room
    socket.on('createRoom', (playerData) => {
        const roomCode = generateRoomCode();
        const room = {
            code: roomCode,
            players: [
                {
                    id: socket.id,
                    ...playerData,
                    playerKey: 'P1',
                    score: 0
                }
            ],
            board: Array(9).fill(null),
            currentTurn: 'P1',
            gameStarted: false,
            winner: null,
            winningLine: null
        };

        rooms.set(roomCode, room);
        socket.join(roomCode);
        socket.emit('roomCreated', { roomCode, playerKey: 'P1', room });
        console.log(`Room created: ${roomCode}`);
    });

    // Join an existing room
    socket.on('joinRoom', ({ roomCode, playerData }) => {
        const room = rooms.get(roomCode);

        if (!room) {
            socket.emit('error', { message: 'Room not found' });
            return;
        }

        if (room.players.length >= 2) {
            socket.emit('error', { message: 'Room is full' });
            return;
        }

        if (room.gameStarted) {
            socket.emit('error', { message: 'Game already in progress' });
            return;
        }

        // Add second player
        room.players.push({
            id: socket.id,
            ...playerData,
            playerKey: 'P2',
            score: 0
        });

        socket.join(roomCode);
        room.gameStarted = true;

        // Notify both players
        io.to(roomCode).emit('gameStart', { room });
        console.log(`Player joined room: ${roomCode}`);
    });

    // Handle player move
    socket.on('makeMove', ({ roomCode, index }) => {
        const room = rooms.get(roomCode);

        if (!room) {
            socket.emit('error', { message: 'Room not found' });
            return;
        }

        // Find which player is making the move
        const player = room.players.find(p => p.id === socket.id);
        if (!player) {
            socket.emit('error', { message: 'You are not in this game' });
            return;
        }

        // Check if it's the player's turn
        if (room.currentTurn !== player.playerKey) {
            socket.emit('error', { message: 'Not your turn' });
            return;
        }

        // Check if the cell is already occupied
        if (room.board[index] !== null) {
            socket.emit('error', { message: 'Cell already occupied' });
            return;
        }

        // Make the move
        room.board[index] = player.playerKey;

        // Check for winner
        const result = checkWinner(room.board);
        if (result) {
            room.winner = result.winner;
            room.winningLine = result.line;

            // Update score if there's a winner
            if (result.winner !== 'Draw') {
                const winningPlayer = room.players.find(p => p.playerKey === result.winner);
                if (winningPlayer) {
                    winningPlayer.score += 10;
                }
            }

            io.to(roomCode).emit('gameOver', {
                board: room.board,
                winner: room.winner,
                winningLine: room.winningLine,
                players: room.players
            });
        } else {
            // Switch turn
            room.currentTurn = room.currentTurn === 'P1' ? 'P2' : 'P1';

            // Broadcast the move to all players in the room
            io.to(roomCode).emit('moveMade', {
                board: room.board,
                currentTurn: room.currentTurn,
                index,
                playerKey: player.playerKey
            });
        }
    });

    // Handle play again
    socket.on('playAgain', ({ roomCode }) => {
        const room = rooms.get(roomCode);

        if (!room) {
            socket.emit('error', { message: 'Room not found' });
            return;
        }

        // Reset the game
        room.board = Array(9).fill(null);
        room.currentTurn = 'P1';
        room.winner = null;
        room.winningLine = null;

        // Notify all players
        io.to(roomCode).emit('gameReset', { room });
        console.log(`Game reset in room: ${roomCode}`);
    });

    // Handle player disconnect
    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);

        // Find and clean up rooms
        for (const [roomCode, room] of rooms.entries()) {
            const playerIndex = room.players.findIndex(p => p.id === socket.id);

            if (playerIndex !== -1) {
                // Notify other players
                socket.to(roomCode).emit('playerLeft', {
                    message: 'Opponent disconnected'
                });

                // Remove the room if game hasn't started or remove player
                if (!room.gameStarted || room.players.length === 1) {
                    rooms.delete(roomCode);
                    console.log(`Room deleted: ${roomCode}`);
                } else {
                    room.players.splice(playerIndex, 1);
                }
            }
        }
    });

    // Leave room manually
    socket.on('leaveRoom', ({ roomCode }) => {
        const room = rooms.get(roomCode);

        if (room) {
            socket.leave(roomCode);
            socket.to(roomCode).emit('playerLeft', {
                message: 'Opponent left the game'
            });

            const playerIndex = room.players.findIndex(p => p.id === socket.id);
            if (playerIndex !== -1) {
                room.players.splice(playerIndex, 1);
            }

            if (room.players.length === 0) {
                rooms.delete(roomCode);
                console.log(`Room deleted: ${roomCode}`);
            }
        }
    });
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        status: 'OK',
        activeRooms: rooms.size,
        timestamp: new Date().toISOString()
    });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📡 Socket.IO ready for connections`);
});
