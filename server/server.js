const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Import routes
const authRoutes = require('./routes/authRoutes');
const routeRoutes = require('./routes/routeRoutes');

// Use routes
app.use('/api/auth', authRoutes);
app.use('/api/routes', routeRoutes);

// Basic route for testing
app.get('/', (req, res) => {
  res.send('Smart Multi-Stop Route Planner API is running');
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});