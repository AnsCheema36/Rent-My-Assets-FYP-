const express = require('express');
const { getChats, getChatMessages, sendChatMessage, startChat} = require('../controllers/chatController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Protected routes - authentication required
router.get('/:userId', authenticate, getChats); // Route to get chats of a specific user
router.get('/messages/:chatId', authenticate ,getChatMessages); // Route to get messages of a specific chat
router.post('/messages/:chatId', authenticate, sendChatMessage); // Route to send messages in a specific chat
router.post('/start', authenticate, startChat); // Route to start a new chat

module.exports = router;