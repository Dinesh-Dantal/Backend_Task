// Importing all dependencies
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

// Importing route files
const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/task');

// Initialize Express app
const app = express();

// Middleware
app.use(express.json()); // to read JSON data from requests
app.use(cors());         // to allow frontend (React) to connect

// Test route
app.get('/', (req, res) => {
  res.send('✅ API is working!');
});

// Connect to MongoDB Atlas
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB connected successfully'))
  .catch((err) => console.error('❌ MongoDB connection error:', err));

// Routes
app.use('/api/auth', authRoutes);   // Register, Login routes
app.use('/api/tasks', taskRoutes);  // CRUD routes for tasks

// Handle invalid routes
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Start the server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
