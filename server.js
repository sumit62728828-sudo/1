const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });
const PORT = process.env.PORT || 3000;
app.use(express.static(path.join(__dirname, 'public')));
app.get('/health', (_req, res) => res.json({ ok: true, service: 'SentaX multiplayer' }));

const rooms = new Map();
const cleanName = (v) => String(v || 'Player').replace(/[^a-zA-Z0-9 _-]/g, '').trim().slice(0, 16) || 'Player';
const cleanRoom = (v) => String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
function roomSnapshot(code) {
  const room = rooms.get(code);
  return room ? [...room.values()] : [];
}
io.on('connection', socket => {
  socket.on('joinRoom', ({ name, roomCode } = {}, reply = () => {}) => {
    const code = cleanRoom(roomCode) || Math.random().toString(36).slice(2, 7).toUpperCase();
    if (!rooms.has(code)) rooms.set(code, new Map());
    const room = rooms.get(code);
    if (room.size >= 12) return reply({ ok: false, message: 'Room full (max 12 in this prototype).' });
    socket.join(code);
    socket.data.roomCode = code;
    const player = { id: socket.id, name: cleanName(name), x: (Math.random() - .5) * 4, z: (Math.random() - .5) * 4, rot: 0, hp: 100 };
    room.set(socket.id, player);
    reply({ ok: true, roomCode: code, selfId: socket.id, players: roomSnapshot(code) });
    socket.to(code).emit('playerJoined', player);
    io.to(code).emit('roomCount', room.size);
  });
  socket.on('move', state => {
    const code = socket.data.roomCode; const room = rooms.get(code);
    if (!room || !room.has(socket.id) || !state) return;
    const p = room.get(socket.id);
    p.x = Math.max(-45, Math.min(45, Number(state.x) || 0));
    p.z = Math.max(-45, Math.min(45, Number(state.z) || 0));
    p.rot = Number(state.rot) || 0;
    socket.to(code).emit('playerMoved', { id: socket.id, x: p.x, z: p.z, rot: p.rot });
  });
  socket.on('fire', () => { const c = socket.data.roomCode; if (c) socket.to(c).emit('playerFired', { id: socket.id }); });
  socket.on('disconnect', () => {
    const c = socket.data.roomCode; const room = rooms.get(c);
    if (!room) return;
    room.delete(socket.id); socket.to(c).emit('playerLeft', socket.id);
    io.to(c).emit('roomCount', room.size);
    if (!room.size) rooms.delete(c);
  });
});
server.listen(PORT, '0.0.0.0', () => console.log(`SentaX multiplayer listening on ${PORT}`));
