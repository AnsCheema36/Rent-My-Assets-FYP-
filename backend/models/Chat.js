const mongoose = require('mongoose');

const chatSchema = new mongoose.Schema({
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }],
    lastMessage: { type: String, required: true },
    lastMessageTimestamp: { type: Date, required: true },
    unreadCount: { type: Number, required: true, default: 0 },
  });

const chatMessageSchema = new mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  chatId: { type: mongoose.Schema.Types.ObjectId, ref: 'Chat', required: true },
});

  
const Chat = mongoose.model('Chat', chatSchema);
const ChatMessage = mongoose.model('ChatMessage', chatMessageSchema);

module.exports = { Chat, ChatMessage }