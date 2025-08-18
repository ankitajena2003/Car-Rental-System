const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');

// Load environment variables from .env file
dotenv.config();

const app = express();

// Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:3000', "https://car-rental-system-phi-nine.vercel.app", "https://chalocar.onrender.com"], 
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-App-Version'],
}));


app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// MongoDB Connection with enhanced error handling and retry logic
const connectDB = async (retryCount = 0) => {
  try {
    console.log('🔄 Attempting to connect to MongoDB...');
    console.log('📍 Connection string:', process.env.MONGO_URI ? 'URI provided' : 'URI missing');
    
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI environment variable is not set');
    }
    
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 30000, // Increased to 30 seconds
      socketTimeoutMS: 60000, // Close sockets after 60 seconds of inactivity
      connectTimeoutMS: 30000, // Give up initial connection after 30 seconds
      heartbeatFrequencyMS: 10000, // Heartbeat every 10 seconds
      maxPoolSize: 10, // Maintain up to 10 socket connections
      retryWrites: true, // Retry failed writes
    });

    console.log('✅ MongoDB Connected Successfully!');
    console.log(`📊 Database: ${conn.connection.name}`);
    console.log(`🌐 Host: ${conn.connection.host}`);
    console.log(`📡 Ready State: ${conn.connection.readyState}`);
    
    // Handle connection events
    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB connection error:', err);
    });
    
    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️ MongoDB disconnected');
    });
    
    mongoose.connection.on('reconnected', () => {
      console.log('🔄 MongoDB reconnected');
    });
    
  } catch (error) {
    console.error('❌ MongoDB Connection Failed:');
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    
    if (error.name === 'MongooseServerSelectionError' || error.name === 'MongoNetworkTimeoutError') {
      console.error('\n🔧 Troubleshooting Steps:');
      console.error('1. Check if your IP address is whitelisted in MongoDB Atlas');
      console.error('2. Verify your MongoDB URI in the .env file');
      console.error('3. Ensure your cluster is running (not paused)');
      console.error('4. Check your network connection');
      console.error('5. Verify database username and password');
      console.error('6. Try connecting from MongoDB Compass with the same URI');
    }
    
    // Retry logic
    if (retryCount < 3) {
      console.log(`🔄 Retrying connection in 5 seconds... (Attempt ${retryCount + 1}/3)`);
      setTimeout(() => connectDB(retryCount + 1), 5000);
    } else {
      console.error('⚠️  Maximum retry attempts reached. Server will continue running without database connection');
      console.error('📝 Please fix the MongoDB connection and restart the server');
    }
  }
};

// Call the connection function
connectDB();

// Routes
const authRoutes = require('./routes/authRoutes');
const carRoutes = require('./routes/carRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const testRoutes = require('./routes/testRoutes');
const adminRoutes = require('./routes/adminRoutes');
const userRoutes = require('./routes/userRoutes');
const contactRoutes = require('./routes/contactRoutes');
const { router: settingsRoutes, publicRouter: settingsPublicRoutes } = require('./routes/settingsRoutes');



// Mount Routes
app.use('/api/users', userRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/cars', carRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/test', testRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/settings', settingsPublicRoutes);
app.use('/api', contactRoutes);

// Root Route
app.get('/', (req, res) => {
  res.send('🚗 Car Rental System API is running...');
});

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
