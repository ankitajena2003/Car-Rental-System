const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

console.log('🔧 MongoDB Connection Test Tool');
console.log('================================\n');

// Check if MONGO_URI exists
if (!process.env.MONGO_URI) {
  console.error('❌ MONGO_URI not found in environment variables');
  console.error('📝 Please ensure you have a .env file with MONGO_URI set');
  process.exit(1);
}

// Log the connection string (hide password for security)
const uriWithoutPassword = process.env.MONGO_URI.replace(/:([^:@]{8})[^:@]*@/, ':****@');
console.log('📍 Connection String:', uriWithoutPassword);
console.log('⏰ Starting connection test...\n');

const testConnection = async () => {
  try {
    console.log('🔄 Step 1: Testing basic connectivity...');
    
    // Test with different timeout settings
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 10000, // 10 seconds
      socketTimeoutMS: 45000,
      family: 4, // Force IPv4
      maxPoolSize: 10,
      serverApi: {
        version: '1',
        strict: true,
        deprecationErrors: true
      }
    });

    console.log('✅ Step 1: Connection established!');
    console.log(`📊 Database: ${conn.connection.name}`);
    console.log(`🌐 Host: ${conn.connection.host}`);
    console.log(`📈 Ready State: ${conn.connection.readyState}`);
    
    console.log('\n🔄 Step 2: Testing database operations...');
    
    // Test a simple database operation
    const collections = await conn.connection.db.listCollections().toArray();
    console.log('✅ Step 2: Database operations working!');
    console.log(`📁 Found ${collections.length} collections`);
    
    // Test creating a simple document
    console.log('\n🔄 Step 3: Testing write operations...');
    const TestModel = mongoose.model('ConnectionTest', new mongoose.Schema({
      timestamp: { type: Date, default: Date.now },
      message: String
    }));
    
    const testDoc = new TestModel({ message: 'Connection test successful' });
    await testDoc.save();
    console.log('✅ Step 3: Write operations working!');
    
    // Clean up test document
    await TestModel.deleteOne({ _id: testDoc._id });
    console.log('🧹 Cleaned up test document');
    
    console.log('\n🎉 All tests passed! MongoDB connection is working properly.');
    console.log('✅ Your MongoDB setup is ready for the application.');
    
  } catch (error) {
    console.error('\n❌ Connection test failed:');
    console.error('Error Type:', error.constructor.name);
    console.error('Error Message:', error.message);
    
    // Provide specific troubleshooting based on error type
    if (error.name === 'MongooseServerSelectionError') {
      console.error('\n🔧 Server Selection Error - Troubleshooting:');
      console.error('1. 🌐 Check Network Access in MongoDB Atlas:');
      console.error('   - Go to MongoDB Atlas → Network Access');
      console.error('   - Add your current IP address: 0.0.0.0/0 (for testing)');
      console.error('   - Wait 2-3 minutes for changes to take effect');
      console.error('\n2. 🔒 Verify Database User Permissions:');
      console.error('   - Go to Database Access → Edit User');
      console.error('   - Ensure user has "Read and write to any database" permission');
      console.error('\n3. 📋 Check Connection String Format:');
      console.error('   mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<database>');
    } else if (error.name === 'MongoParseError') {
      console.error('\n🔧 Connection String Error:');
      console.error('1. Check if your connection string is properly formatted');
      console.error('2. Ensure password doesn\'t contain special characters');
      console.error('3. If password has special chars, URL encode them');
    } else if (error.code === 8000) {
      console.error('\n🔧 Authentication Error:');
      console.error('1. Double-check your username and password');
      console.error('2. Verify the database name in your connection string');
      console.error('3. Check if the user has correct permissions');
    }
    
    console.error('\n📞 If issues persist:');
    console.error('1. Try connecting from MongoDB Compass with the same URI');
    console.error('2. Check MongoDB Atlas cluster status');
    console.error('3. Verify your internet connection');
  } finally {
    try {
      await mongoose.connection.close();
      console.log('\n🔌 Connection closed');
    } catch (closeError) {
      console.error('Error closing connection:', closeError.message);
    }
    process.exit(0);
  }
};

// Run the test
testConnection();
