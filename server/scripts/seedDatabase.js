const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('../models/User');
const Car = require('../models/Car');
const Booking = require('../models/Booking');

// Load environment variables
dotenv.config();

// Sample data
const sampleUsers = [
  {
    name: 'Admin User',
    username: 'admin',
    email: 'admin@chalocars.com',
    password: 'admin123',
    role: 'admin'
  },
  {
    name: 'John Doe',
    username: 'johndoe',
    email: 'john.doe@email.com',
    password: 'password123',
    role: 'user'
  },
  {
    name: 'Jane Smith',
    username: 'janesmith',
    email: 'jane.smith@email.com',
    password: 'password123',
    role: 'user'
  },
  {
    name: 'Mike Wilson',
    username: 'mikewilson',
    email: 'mike.wilson@email.com',
    password: 'password123',
    role: 'user'
  },
  {
    name: 'Sarah Davis',
    username: 'sarahdavis',
    email: 'sarah.davis@email.com',
    password: 'password123',
    role: 'user'
  }
];

const sampleCars = [
  {
    make: 'Toyota',
    model: 'Corolla',
    year: 2023,
    fuelType: 'Petrol',
    seats: 5,
    pricePerDay: 2500,
    image: 'https://images.unsplash.com/photo-1549924231-f129b911e442?w=800&h=600&fit=crop',
    availability: true
  },
  {
    make: 'Honda',
    model: 'City',
    year: 2022,
    fuelType: 'Petrol',
    seats: 5,
    pricePerDay: 2800,
    image: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&h=600&fit=crop',
    availability: true
  },
  {
    make: 'Maruti',
    model: 'Swift',
    year: 2023,
    fuelType: 'Petrol',
    seats: 5,
    pricePerDay: 2200,
    image: 'https://images.unsplash.com/photo-1502877338535-766e1452684a?w=800&h=600&fit=crop',
    availability: true
  },
  {
    make: 'Hyundai',
    model: 'Creta',
    year: 2023,
    fuelType: 'Diesel',
    seats: 5,
    pricePerDay: 3500,
    image: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800&h=600&fit=crop',
    availability: true
  },
  {
    make: 'Tata',
    model: 'Nexon',
    year: 2022,
    fuelType: 'Electric',
    seats: 5,
    pricePerDay: 3200,
    image: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&h=600&fit=crop',
    availability: true
  },
  {
    make: 'BMW',
    model: 'X5',
    year: 2023,
    fuelType: 'Petrol',
    seats: 7,
    pricePerDay: 8500,
    image: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&h=600&fit=crop',
    availability: true
  },
  {
    make: 'Mercedes',
    model: 'C-Class',
    year: 2023,
    fuelType: 'Petrol',
    seats: 5,
    pricePerDay: 7500,
    image: 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=800&h=600&fit=crop',
    availability: true
  },
  {
    make: 'Audi',
    model: 'Q7',
    year: 2022,
    fuelType: 'Diesel',
    seats: 7,
    pricePerDay: 9500,
    image: 'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=800&h=600&fit=crop',
    availability: true
  },
  {
    make: 'Mahindra',
    model: 'Thar',
    year: 2023,
    fuelType: 'Diesel',
    seats: 4,
    pricePerDay: 4500,
    image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop',
    availability: true
  },
  {
    make: 'Kia',
    model: 'Seltos',
    year: 2023,
    fuelType: 'Petrol',
    seats: 5,
    pricePerDay: 3800,
    image: 'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=800&h=600&fit=crop',
    availability: true
  }
];

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Car.deleteMany({});
    await Booking.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create users with hashed passwords
    const hashedUsers = await Promise.all(
      sampleUsers.map(async (user) => ({
        ...user,
        password: await bcrypt.hash(user.password, 10)
      }))
    );

    const createdUsers = await User.insertMany(hashedUsers);
    console.log('👥 Created sample users');

    // Create cars
    const createdCars = await Car.insertMany(sampleCars);
    console.log('🚗 Created sample cars');

    // Create some sample bookings
    const sampleBookings = [
      {
        user: createdUsers[1]._id, // John Doe
        car: createdCars[0]._id,   // Toyota Corolla
        pickupDateTime: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
        returnDateTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
        fullName: 'John Doe',
        email: 'john.doe@email.com',
        mobile: '+91-9876543210',
        location: 'Mumbai, Maharashtra',
        status: 'approved'
      },
      {
        user: createdUsers[2]._id, // Jane Smith
        car: createdCars[3]._id,   // Hyundai Creta
        pickupDateTime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // Day after tomorrow
        returnDateTime: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
        fullName: 'Jane Smith',
        email: 'jane.smith@email.com',
        mobile: '+91-9876543211',
        location: 'Delhi, India',
        status: 'pending'
      },
      {
        user: createdUsers[3]._id, // Mike Wilson
        car: createdCars[5]._id,   // BMW X5
        pickupDateTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 1 week from now
        returnDateTime: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
        fullName: 'Mike Wilson',
        email: 'mike.wilson@email.com',
        mobile: '+91-9876543212',
        location: 'Bangalore, Karnataka',
        status: 'pending'
      }
    ];

    await Booking.insertMany(sampleBookings);
    console.log('📅 Created sample bookings');

    console.log('\n✅ Database seeded successfully!');
    console.log('\n🔐 Admin Login Credentials:');
    console.log('Username: admin');
    console.log('Password: admin123');
    console.log('\n👤 Sample User Login Credentials:');
    console.log('Username: johndoe');
    console.log('Password: password123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

// Run the seed function
seedDatabase();
