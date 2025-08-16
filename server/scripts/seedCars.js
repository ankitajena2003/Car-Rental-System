const mongoose = require('mongoose');
const Car = require('../models/Car');
require('dotenv').config();

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/chalocars');
        console.log('MongoDB Connected for seeding cars');
    } catch (error) {
        console.error('Database connection error:', error);
        process.exit(1);
    }
};

const sampleCars = [
    // Luxury Cars
    {
        make: "BMW",
        model: "X5",
        year: 2023,
        fuelType: "Petrol",
        seats: 7,
        pricePerDay: 4500,
        image: "https://imgd.aeplcdn.com/1056x594/n/cw/ec/106815/x5-exterior-right-front-three-quarter-4.jpeg",
        availability: true
    },
    {
        make: "Mercedes-Benz",
        model: "C-Class",
        year: 2022,
        fuelType: "Petrol",
        seats: 5,
        pricePerDay: 3800,
        image: "https://imgd.aeplcdn.com/1056x594/n/cw/ec/130591/c-class-exterior-right-front-three-quarter-109.jpeg",
        availability: true
    },
    {
        make: "Audi",
        model: "A4",
        year: 2023,
        fuelType: "Petrol",
        seats: 5,
        pricePerDay: 3500,
        image: "https://imgd.aeplcdn.com/1056x594/n/cw/ec/15/versions/audi-a4-premium-plus1563.jpg",
        availability: true
    },
    {
        make: "Jaguar",
        model: "XF",
        year: 2022,
        fuelType: "Petrol",
        seats: 5,
        pricePerDay: 4200,
        image: "https://imgd.aeplcdn.com/1056x594/n/cw/ec/47051/xf-exterior-right-front-three-quarter-3.jpeg",
        availability: true
    },
    
    // Premium SUVs
    {
        make: "Range Rover",
        model: "Evoque",
        year: 2023,
        fuelType: "Petrol",
        seats: 5,
        pricePerDay: 5200,
        image: "https://imgd.aeplcdn.com/1056x594/n/cw/ec/144681/range-rover-evoque-exterior-right-front-three-quarter-11.jpeg",
        availability: true
    },
    {
        make: "Volvo",
        model: "XC90",
        year: 2022,
        fuelType: "Hybrid",
        seats: 7,
        pricePerDay: 4800,
        image: "https://imgd.aeplcdn.com/1056x594/n/cw/ec/139665/xc90-exterior-right-front-three-quarter-11.jpeg",
        availability: true
    },
    
    // Mid-Range Cars
    {
        make: "Honda",
        model: "City",
        year: 2023,
        fuelType: "Petrol",
        seats: 5,
        pricePerDay: 2200,
        image: "https://imgd.aeplcdn.com/1056x594/n/cw/ec/134287/city-exterior-right-front-three-quarter-76.jpeg",
        availability: true
    },
    {
        make: "Hyundai",
        model: "Creta",
        year: 2023,
        fuelType: "Petrol",
        seats: 5,
        pricePerDay: 2800,
        image: "https://imgd.aeplcdn.com/1056x594/n/cw/ec/106815/creta-exterior-right-front-three-quarter-4.jpeg",
        availability: true
    },
    {
        make: "Kia",
        model: "Seltos",
        year: 2022,
        fuelType: "Diesel",
        seats: 5,
        pricePerDay: 2600,
        image: "https://imgd.aeplcdn.com/1056x594/n/cw/ec/130591/seltos-exterior-right-front-three-quarter-109.jpeg",
        availability: true
    },
    {
        make: "Tata",
        model: "Nexon",
        year: 2023,
        fuelType: "Electric",
        seats: 5,
        pricePerDay: 2400,
        image: "https://imgd.aeplcdn.com/1056x594/n/cw/ec/141867/nexon-ev-exterior-right-front-three-quarter-73.jpeg",
        availability: true
    },
    
    // Budget Cars
    {
        make: "Maruti Suzuki",
        model: "Swift",
        year: 2023,
        fuelType: "Petrol",
        seats: 5,
        pricePerDay: 1800,
        image: "https://imgd.aeplcdn.com/1056x594/n/cw/ec/54399/swift-exterior-right-front-three-quarter-110.jpeg",
        availability: true
    },
    {
        make: "Maruti Suzuki",
        model: "Baleno",
        year: 2022,
        fuelType: "Petrol",
        seats: 5,
        pricePerDay: 1900,
        image: "https://imgd.aeplcdn.com/1056x594/n/cw/ec/102663/baleno-exterior-right-front-three-quarter-67.jpeg",
        availability: true
    },
    {
        make: "Hyundai",
        model: "i20",
        year: 2023,
        fuelType: "Petrol",
        seats: 5,
        pricePerDay: 2000,
        image: "https://imgd.aeplcdn.com/1056x594/n/cw/ec/106815/i20-exterior-right-front-three-quarter-4.jpeg",
        availability: true
    },
    {
        make: "Nissan",
        model: "Magnite",
        year: 2022,
        fuelType: "Petrol",
        seats: 5,
        pricePerDay: 2100,
        image: "https://imgd.aeplcdn.com/1056x594/n/cw/ec/141115/magnite-exterior-right-front-three-quarter-3.jpeg",
        availability: true
    },
    
    // Premium Hatchbacks
    {
        make: "Volkswagen",
        model: "Polo",
        year: 2022,
        fuelType: "Petrol",
        seats: 5,
        pricePerDay: 2300,
        image: "https://imgd.aeplcdn.com/1056x594/n/cw/ec/27074/polo-exterior-right-front-three-quarter-148827.jpeg",
        availability: true
    },
    {
        make: "Skoda",
        model: "Rapid",
        year: 2023,
        fuelType: "Petrol",
        seats: 5,
        pricePerDay: 2500,
        image: "https://imgd.aeplcdn.com/1056x594/n/cw/ec/27074/rapid-exterior-right-front-three-quarter-148827.jpeg",
        availability: true
    },
    
    // Electric Vehicles
    {
        make: "MG",
        model: "ZS EV",
        year: 2023,
        fuelType: "Electric",
        seats: 5,
        pricePerDay: 3200,
        image: "https://imgd.aeplcdn.com/1056x594/n/cw/ec/130181/zs-ev-exterior-right-front-three-quarter-109.jpeg",
        availability: true
    },
    {
        make: "Tata",
        model: "Tigor EV",
        year: 2022,
        fuelType: "Electric",
        seats: 5,
        pricePerDay: 2200,
        image: "https://imgd.aeplcdn.com/1056x594/n/cw/ec/141867/tigor-ev-exterior-right-front-three-quarter-73.jpeg",
        availability: true
    },
    
    // Large SUVs
    {
        make: "Toyota",
        model: "Fortuner",
        year: 2023,
        fuelType: "Diesel",
        seats: 7,
        pricePerDay: 4000,
        image: "https://imgd.aeplcdn.com/1056x594/n/cw/ec/40087/fortuner-exterior-right-front-three-quarter-8.jpeg",
        availability: true
    },
    {
        make: "Ford",
        model: "Endeavour",
        year: 2022,
        fuelType: "Diesel",
        seats: 7,
        pricePerDay: 3800,
        image: "https://imgd.aeplcdn.com/1056x594/n/cw/ec/27074/endeavour-exterior-right-front-three-quarter-148827.jpeg",
        availability: true
    },
    
    // Compact SUVs
    {
        make: "Renault",
        model: "Duster",
        year: 2022,
        fuelType: "Petrol",
        seats: 5,
        pricePerDay: 2400,
        image: "https://imgd.aeplcdn.com/1056x594/n/cw/ec/27074/duster-exterior-right-front-three-quarter-148827.jpeg",
        availability: true
    },
    {
        make: "Jeep",
        model: "Compass",
        year: 2023,
        fuelType: "Petrol",
        seats: 5,
        pricePerDay: 3500,
        image: "https://imgd.aeplcdn.com/1056x594/n/cw/ec/27074/compass-exterior-right-front-three-quarter-148827.jpeg",
        availability: true
    },
    
    // Luxury Sedans
    {
        make: "Honda",
        model: "Accord",
        year: 2022,
        fuelType: "Hybrid",
        seats: 5,
        pricePerDay: 3800,
        image: "https://imgd.aeplcdn.com/1056x594/n/cw/ec/27074/accord-exterior-right-front-three-quarter-148827.jpeg",
        availability: true
    },
    {
        make: "Skoda",
        model: "Octavia",
        year: 2023,
        fuelType: "Petrol",
        seats: 5,
        pricePerDay: 3200,
        image: "https://imgd.aeplcdn.com/1056x594/n/cw/ec/27074/octavia-exterior-right-front-three-quarter-148827.jpeg",
        availability: true
    },
    
    // Performance Cars
    {
        make: "Volkswagen",
        model: "Virtus",
        year: 2023,
        fuelType: "Petrol",
        seats: 5,
        pricePerDay: 2800,
        image: "https://imgd.aeplcdn.com/1056x594/n/cw/ec/27074/virtus-exterior-right-front-three-quarter-148827.jpeg",
        availability: true
    }
];

const seedCars = async () => {
    try {
        await connectDB();
        
        // Clear existing cars
        await Car.deleteMany({});
        console.log('Cleared existing cars');
        
        // Insert new cars
        const insertedCars = await Car.insertMany(sampleCars);
        console.log(`Successfully added ${insertedCars.length} cars to the database`);
        
        // Display summary
        console.log('\n📊 Cars added by category:');
        const categories = {};
        insertedCars.forEach(car => {
            const category = car.pricePerDay >= 4000 ? 'Luxury' : 
                           car.pricePerDay >= 3000 ? 'Premium' : 
                           car.pricePerDay >= 2500 ? 'Mid-Range' : 'Budget';
            categories[category] = (categories[category] || 0) + 1;
        });
        
        Object.entries(categories).forEach(([category, count]) => {
            console.log(`${category}: ${count} cars`);
        });
        
        console.log('\n🚗 Sample cars:');
        insertedCars.slice(0, 5).forEach(car => {
            console.log(`- ${car.make} ${car.model} (${car.year}) - ₹${car.pricePerDay}/day`);
        });
        
        process.exit(0);
    } catch (error) {
        console.error('Error seeding cars:', error);
        process.exit(1);
    }
};

seedCars();
