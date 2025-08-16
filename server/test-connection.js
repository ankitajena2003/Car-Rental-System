const mongoose = require('mongoose');
require('dotenv').config();

console.log('🔧 MongoDB Connection Test');
console.log('=========================');

// Check if MONGO_URI is set
if (!process.env.MONGO_URI) {
  console.error('❌ MONGO_URI environment variable is not set');
  console.log('📝 Please add MONGO_URI to your .env file');
  process.exit(1);
}

// Mask the password in the URI for logging
const maskedUri = process.env.MONGO_URI.replace(/\/\/([^:]+):([^@]+)@/, '//***:***@');
console.log('📍 Connection String:', maskedUri);

async function testConnection() {
  try {
    console.log('\n🔄 Testing MongoDB connection...');
    
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 30000,
      socketTimeoutMS: 60000,
      connectTimeoutMS: 30000,
      heartbeatFrequencyMS: 10000,
      maxPoolSize: 10,
      retryWrites: true,
    });

    console.log('✅ MongoDB Connected Successfully!');
    console.log(`📊 Database: ${conn.connection.name}`);
    console.log(`🌐 Host: ${conn.connection.host}`);
    console.log(`📡 Ready State: ${conn.connection.readyState}`);
    console.log(`📈 Connection Pool Size: ${conn.connection.maxPoolSize}`);
    
    // Test a simple operation
    console.log('\n🧪 Testing database operation...');
    const collections = await conn.connection.db.listCollections().toArray();
    console.log(`📋 Found ${collections.length} collections in database`);
    
    if (collections.length > 0) {
      console.log('📁 Collections:', collections.map(c => c.name).join(', '));
    }
    
    console.log('\n✅ Connection test successful!');
    
  } catch (error) {
    console.error('\n❌ Connection test failed:');
    console.error('Error type:', error.constructor.name);
    console.error('Error message:', error.message);
    
    if (error.name === 'MongooseServerSelectionError') {
      console.error('\n🔧 Common solutions:');
      console.error('1. Check your internet connection');
      console.error('2. Verify your MongoDB Atlas cluster is running');
      console.error('3. Whitelist your IP address in MongoDB Atlas:');
      console.error('   - Go to Network Access in Atlas dashboard');
      console.error('   - Add your current IP or use 0.0.0.0/0 for all IPs');
      console.error('4. Check your database username and password');
      console.error('5. Ensure your connection string is correct');
    }
    
    if (error.message.includes('authentication failed')) {
      console.error('\n🔐 Authentication issue:');
      console.error('- Verify your database username and password');
      console.error('- Check if the user has proper permissions');
    }
    
    if (error.message.includes('network timeout')) {
      console.error('\n🌐 Network issue:');
      console.error('- Check your internet connection');
      console.error('- Try connecting from a different network');
      console.error('- Verify firewall settings');
    }
    
  } finally {
    // Close the connection
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
      console.log('\n🔌 Connection closed');
    }
    process.exit(0);
  }
}

// Handle process termination
process.on('SIGINT', async () => {
  console.log('\n⚠️  Received SIGINT, closing connection...');
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
  process.exit(0);
});

testConnection();
