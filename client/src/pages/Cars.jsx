import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCars } from '../services/api';
import { toast, apiToast, carToast } from '../utils/toast';
import { FaFilter, FaSearch, FaStar, FaGasPump, FaUsers, FaCalendarAlt } from 'react-icons/fa';
import Footer from '../components/Footer';
import BookingModal from '../components/BookingModal';
import { CarLoader, FloatingCars } from '../components/CarAnimation';

const Cars = () => {
    const [cars, setCars] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [sortBy, setSortBy] = useState('');
    const [priceRange, setPriceRange] = useState([0, 10000]);
    const [availabilityFilter, setAvailabilityFilter] = useState('');
    const [showBookingModal, setShowBookingModal] = useState(false);
    const [selectedCar, setSelectedCar] = useState(null);
    const [showFilters, setShowFilters] = useState(false);
    const navigate = useNavigate();

    const handleBookNow = (car) => {
        const token = localStorage.getItem('token');
        if (!token) {
            toast.error('Please login to book a car', {
                description: 'You need to be logged in to make a booking',
                action: {
                    label: 'Login',
                    onClick: () => navigate('/login')
                }
            });
            return;
        }
        
        setSelectedCar(car);
        setShowBookingModal(true);
    };

    useEffect(() => {
        const fetchCars = async () => {
            const loadingToast = toast.loading('Loading amazing cars...');

            try {
                setLoading(true);
                const res = await getCars();
                setCars(res.data);

                toast.dismiss(loadingToast);
                toast.success(`Found ${res.data.length} cars available for you!`, {
                    description: 'Explore our premium collection',
                });
            } catch (err) {
                console.error('Error fetching cars:', err);
                toast.dismiss(loadingToast);
                apiToast.error(err, 'Failed to load cars. Please try again.');
            } finally {
                setLoading(false);
            }
        };
        fetchCars();
    }, []);

    const handleSearch = (e) => setSearch(e.target.value);
    const handleSort = (e) => setSortBy(e.target.value);
    const handleAvailabilityChange = (e) => setAvailabilityFilter(e.target.value);
    const handlePriceChange = (e, index) => {
        const newRange = [...priceRange];
        newRange[index] = Number(e.target.value);
        setPriceRange(newRange);
    };

    const renderStars = (rating) => {
        if (!rating || rating <= 0) return 'No ratings yet';
        const fullStars = Math.floor(rating);
        const halfStar = rating % 1 >= 0.5;
        return '⭐'.repeat(fullStars) + (halfStar ? '½' : '');
    };

    const filteredCars = cars
        .filter(car =>
            car.model.toLowerCase().includes(search.toLowerCase()) &&
            car.pricePerDay >= priceRange[0] &&
            car.pricePerDay <= priceRange[1] &&
            (availabilityFilter === ''
                || (availabilityFilter === 'available' && car.availability)
                || (availabilityFilter === 'unavailable' && !car.availability))
        )
        .sort((a, b) => {
            if (sortBy === 'price-low') return a.pricePerDay - b.pricePerDay;
            if (sortBy === 'price-high') return b.pricePerDay - a.pricePerDay;
            return 0;
        });

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 relative overflow-hidden">
                <FloatingCars className="opacity-20" />
                <div className="text-center relative z-10">
                    <CarLoader size="lg" className="text-primary-400 mb-6" />
                    <p className="text-white text-xl font-semibold">Loading amazing cars...</p>
                    <p className="text-gray-300 mt-2">Finding the perfect ride for you</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900">
            {/* Hero Section */}
            <div className="relative pt-20 pb-10">
                <div className="absolute inset-0 bg-black/20"></div>
                <div className="relative z-10 text-center text-white px-4">
                    <h1 className="text-4xl md:text-6xl font-heading font-bold mb-4 animate-fade-in">
                        Find Your Perfect <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-secondary-400">Ride</span>
                    </h1>
                    <p className="text-lg md:text-xl text-gray-300 max-w-2xl mx-auto">
                        Discover our premium collection of vehicles, from luxury sedans to adventure SUVs
                    </p>
                </div>
            </div>

            {/* Filters Section */}
            <div className="sticky top-16 z-40 bg-black/80 backdrop-blur-md border-b border-white/10">
                <div className="max-w-7xl mx-auto px-4 py-4">
                    <div className="flex flex-col lg:flex-row gap-4 items-center">
                        {/* Search */}
                        <div className="relative flex-1 max-w-md">
                            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by make, model..."
                                value={search}
                                onChange={handleSearch}
                                className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                            />
                        </div>

                        {/* Filter Toggle */}
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className="flex items-center gap-2 px-4 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl transition-colors"
                        >
                            <FaFilter />
                            Filters
                        </button>

                        {/* Sort */}
                        <select
                            value={sortBy}
                            onChange={handleSort}
                            className="px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                        >
                            <option value="" className="bg-gray-800">Sort by</option>
                            <option value="price-low" className="bg-gray-800">Price: Low to High</option>
                            <option value="price-high" className="bg-gray-800">Price: High to Low</option>
                        </select>
                    </div>

                    {/* Expanded Filters */}
                    {showFilters && (
                        <div className="mt-4 p-4 bg-white/5 rounded-xl border border-white/10 animate-slide-up">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {/* Availability Filter */}
                                <select
                                    value={availabilityFilter}
                                    onChange={handleAvailabilityChange}
                                    className="px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                                >
                                    <option value="" className="bg-gray-800">All Cars</option>
                                    <option value="available" className="bg-gray-800">Available Only</option>
                                    <option value="unavailable" className="bg-gray-800">Out of Stock</option>
                                </select>

                                {/* Price Range */}
                                <div className="col-span-2">
                                    <div className="flex items-center gap-4 text-white">
                                        <div className="flex-1">
                                            <label className="block text-sm font-medium mb-2">Price Range: ₹{priceRange[0]} - ₹{priceRange[1]}</label>
                                            <div className="flex items-center gap-4">
                                                <input
                                                    type="range"
                                                    min={0}
                                                    max={20000}
                                                    step={100}
                                                    value={priceRange[0]}
                                                    onChange={(e) => handlePriceChange(e, 0)}
                                                    className="flex-1"
                                                />
                                                <input
                                                    type="range"
                                                    min={0}
                                                    max={20000}
                                                    step={100}
                                                    value={priceRange[1]}
                                                    onChange={(e) => handlePriceChange(e, 1)}
                                                    className="flex-1"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Cars Grid */}
            <div className="max-w-7xl mx-auto px-4 py-8">
                {filteredCars.length === 0 ? (
                    <div className="text-center text-white py-20">
                        <div className="text-6xl mb-4">🚗</div>
                        <h3 className="text-2xl font-bold mb-2">No cars found</h3>
                        <p className="text-gray-400">Try adjusting your filters to see more results</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredCars.map(car => (
                            <div
                                key={car._id}
                                className="group bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl overflow-hidden hover:bg-white/15 hover:border-white/30 transition-all duration-300 hover:scale-[1.02] hover:shadow-glow"
                            >
                                {/* Car Image */}
                                <div className="relative overflow-hidden">
                                    <img
                                        src={car.image}
                                        alt={`${car.make} ${car.model}`}
                                        className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-500"
                                    />
                                    <div className="absolute top-4 right-4">
                                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${car.availability
                                                ? 'bg-green-500/80 text-white'
                                                : 'bg-red-500/80 text-white'
                                            }`}>
                                            {car.availability ? 'Available' : 'Unavailable'}
                                        </span>
                                    </div>
                                </div>

                                {/* Car Details */}
                                <div className="p-6 text-white">
                                    <h3 className="text-xl font-bold mb-2">{car.make} {car.model}</h3>

                                    <div className="grid grid-cols-2 gap-3 text-sm text-gray-300 mb-4">
                                        <div className="flex items-center gap-2">
                                            <FaCalendarAlt className="text-primary-400" />
                                            {car.year}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <FaGasPump className="text-primary-400" />
                                            {car.fuelType}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <FaUsers className="text-primary-400" />
                                            {car.seats} seats
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <FaStar className="text-yellow-400" />
                                            {renderStars(car.rating)}
                                        </div>
                                    </div>

                                    {car.review && (
                                        <p className="text-sm text-gray-400 italic mb-4 line-clamp-2">"{car.review}"</p>
                                    )}

                                    <div className="flex items-center justify-between">
                                        <div>
                                            <span className="text-2xl font-bold text-green-400">₹{car.pricePerDay}</span>
                                            <span className="text-gray-400 text-sm">/day</span>
                                        </div>

                                        {car.availability ? (
                                            <button
                                                onClick={() => handleBookNow(car)}
                                                className="px-6 py-2 bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 text-white rounded-xl font-medium transition-all duration-300 hover:shadow-glow transform hover:-translate-y-1"
                                            >
                                                Book Now
                                            </button>
                                        ) : (
                                            <button
                                                onClick={() => carToast.carUnavailable(`${car.make} ${car.model}`)}
                                                className="px-6 py-2 bg-red-500/80 text-white rounded-xl font-medium cursor-not-allowed opacity-80"
                                                disabled
                                            >
                                                Out of Stock
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Enhanced Footer */}
            <Footer />

            {/* Booking Modal */}
            <BookingModal 
                isOpen={showBookingModal}
                onClose={() => {
                    setShowBookingModal(false);
                    setSelectedCar(null);
                }}
                car={selectedCar}
            />
        </div>
    );
};

export default Cars;
