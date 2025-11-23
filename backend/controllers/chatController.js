const { Chat, ChatMessage } = require('../models/Chat');


const getChats = async (req, res) => {
    try {
        const { userId } = req.params;
        if (!userId) {
        return res.status(400).json({ message: 'User ID is required' });
        }
        const chats = await Chat.find({participants: { $all: [userId], $size: 2 }}).populate('participants', 'username profileImage');
        res.json(chats);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getChatMessages = async (req, res) => {
    try {
        const { chatId } = req.params;
        if (!chatId) {
            return res.status(400).json({ message: 'Chat ID is required' });
        }
        
        const messages = await ChatMessage.find({ chatId }).populate('sender', 'username profileImage').sort({ timestamp: 1 });     
            
        res.json(messages);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const sendChatMessage = async (req, res) => {
  try {
    const { text, sender } = req.body;
    const { chatId } = req.params;
    const newMessage = new ChatMessage({ sender, text, chatId });
    await newMessage.save();

    // Update the chat's last message and unread count
    await Chat.findByIdAndUpdate(chatId, {
      lastMessage: text,
      lastMessageTimestamp: newMessage.timestamp,
      unreadCount: 0, // Don't have a clue how to differeniate
    });

    res.status(201).json(newMessage);
    
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const startChat = async (req, res) => {
  try {
    const { userId, ownerId, itemId } = req.body;
    
    if (!userId || !ownerId) {
      return res.status(400).json({ message: 'User IDs are required' });
    }
    
    // Check if a chat already exists between these users
    let existingChat = await Chat.findOne({
      participants: { $all: [userId, ownerId], $size: 2 }
    }).populate('participants', 'username profileImage');
    
    if (existingChat) {
      return res.status(200).json({ 
        message: 'Chat already exists', 
        chat: existingChat 
      });
    }
    
    // Create a new chat if one doesn't exist
    const newChat = new Chat({
      participants: [userId, ownerId],
      lastMessage: `Chat started about an item`,
      lastMessageTimestamp: new Date(),
      unreadCount: 0
    });
    
    await newChat.save();
    
    // Populate participants for the response
    const populatedChat = await Chat.findById(newChat._id)
      .populate('participants', 'username profileImage');
    
    res.status(201).json({ 
      message: 'Chat created successfully', 
      chat: populatedChat 
    });
    
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getChats, getChatMessages, sendChatMessage, startChat };