const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Increase payload size limit
// for the pictures we will upload, the default limit is 1mb so we incerease it to 10mb
app.use(express.json({ limit: '10mb' })); // Adjust the size limit as needed
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Middleware
app.use(express.json());

// MongoDB Connection
const mongoURI = process.env.MONGO_URI;

mongoose.connect(mongoURI).then(() => {
  console.log('MongoDB connected successfully!');
}).catch(err => {
  console.error('MongoDB connection error:', err);
}); 

// Allow All origins
app.use(cors({
    origin: '*', // Be more specific in production
    methods: ['GET', 'POST', 'DELETE', 'PUT'],
  }));

// Routes
app.use('/api/auth', require('./routes/auth')); // Authentication Routes
app.use('/api/user', require('./routes/user')); // User Profile Routes
app.use('/api/category', require('./routes/category')) // Category Routes
app.use('/api/item', require('./routes/item')); // Items Routes
app.use('/api/chat', require('./routes/chat')); // Chat Routes
app.use('/api/wishlist',require('./routes/wishlist')) // Wishlist Routes

// Start Server
const PORT = process.env.PORT;

app.listen(PORT,'0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});

