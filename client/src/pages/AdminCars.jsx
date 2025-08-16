import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    FaCar,
    FaPlus,
    FaEdit,
    FaTrash,
    FaEye,
    FaEyeSlash,
    FaSearch,
    FaFilter,
    FaSort,
    FaGasPump,
    FaUsers,
    FaCalendarAlt,
    FaRupeeSign
} from 'react-icons/fa';
import AdminLayout from '../components/AdminLayout';
import { toast } from '../utils/toast';
import API from '../services/api';
import { CarLoader } from '../components/CarAnimation';

const AdminCars = ({onAddCarModalStateChange}) => {
    const [cars, setCars] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [sortBy, setSortBy] = useState('createdAt');
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedCar, setSelectedCar] = useState(null);

    const [carForm, setCarForm] = useState({
        make: '',
        model: '',
        year: new Date().getFullYear(),
        fuelType: 'Petrol',
        seats: 5,
        pricePerDay: '',
        image: '',
        availability: true
    });

    useEffect(() => {
        fetchCars();
    }, []);

    // Notify parent about any modal state changes
    useEffect(() => {
        const isAnyModalOpen = showAddModal || showEditModal;
        console.log('AdminCars modal state change:', { showAddModal, showEditModal, isAnyModalOpen });
        if (typeof onAddCarModalStateChange === 'function') {
            onAddCarModalStateChange(isAnyModalOpen);
        }
    }, [showAddModal, showEditModal, onAddCarModalStateChange]);

    const fetchCars = async () => {
        try {
            setLoading(true);
            const response = await API.get('/cars');
            setCars(response.data);
        } catch (error) {
            toast.error('Failed to fetch cars');
            console.error('Error fetching cars:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddCar = async (e) => {
        e.preventDefault();
        try {
            const response = await API.post('/cars', carForm);
            setCars([...cars, response.data]);
            toast.success('Car added successfully!');
            setShowAddModal(false);
            resetForm();
        } catch (error) {
            toast.error('Failed to add car');
            console.error('Error adding car:', error);
        }
    };

    const handleUpdateCar = async (e) => {
        e.preventDefault();
        try {
            const response = await API.put(`/cars/${selectedCar._id}`, carForm);
            setCars(cars.map(car => car._id === selectedCar._id ? response.data : car));
            toast.success('Car updated successfully!');
            setShowEditModal(false);
            resetForm();
        } catch (error) {
            toast.error('Failed to update car');
            console.error('Error updating car:', error);
        }
    };

    const handleDeleteCar = async (carId) => {
        if (window.confirm('Are you sure you want to delete this car?')) {
            try {
                await API.delete(`/cars/${carId}`);
                setCars(cars.filter(car => car._id !== carId));
                toast.success('Car deleted successfully');
            } catch (error) {
                toast.error('Failed to delete car');
                console.error('Error deleting car:', error);
            }
        }
    };

    const toggleCarAvailability = async (carId, currentAvailability) => {
        try {
            const response = await API.patch(`/cars/${carId}`, {
                availability: !currentAvailability
            });
            setCars(cars.map(car => 
                car._id === carId ? { ...car, availability: !currentAvailability } : car
            ));
            toast.success(`Car ${!currentAvailability ? 'enabled' : 'disabled'} successfully`);
        } catch (error) {
            toast.error('Failed to update car availability');
            console.error('Error updating availability:', error);
        }
    };

    const resetForm = () => {
        setCarForm({
            make: '',
            model: '',
            year: new Date().getFullYear(),
            fuelType: 'Petrol',
            seats: 5,
            pricePerDay: '',
            image: '',
            availability: true
        });
        setSelectedCar(null);
    };

    const openEditModal = (car) => {
        setSelectedCar(car);
        setCarForm({
            make: car.make,
            model: car.model,
            year: car.year,
            fuelType: car.fuelType,
            seats: car.seats,
            pricePerDay: car.pricePerDay,
            image: car.image,
            availability: car.availability
        });
        setShowEditModal(true);
    };

    const filteredCars = cars.filter(car => {
        const matchesSearch = `${car.make} ${car.model}`.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesFilter = filterStatus === 'all' || 
                             (filterStatus === 'available' && car.availability) ||
                             (filterStatus === 'unavailable' && !car.availability);
        return matchesSearch && matchesFilter;
    });

    const sortedCars = [...filteredCars].sort((a, b) => {
        switch (sortBy) {
            case 'make':
                return a.make.localeCompare(b.make);
            case 'pricePerDay':
                return a.pricePerDay - b.pricePerDay;
            case 'year':
                return b.year - a.year;
            default:
                return new Date(b.createdAt) - new Date(a.createdAt);
        }
    });

    const CarModal = ({ show, onClose, onSubmit, title, isEdit = false }) => {
        if (!show) return null;

        return (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-gray-800 rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
                >
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-bold text-white">{title}</h2>
                        <button
                            onClick={onClose}
                            className="text-gray-400 hover:text-white transition-colors"
                        >
                            ✕
                        </button>
                    </div>

                    <form onSubmit={onSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-gray-300 text-sm font-medium mb-2">Make</label>
                                <input
                                    type="text"
                                    value={carForm.make}
                                    onChange={(e) => setCarForm({...carForm, make: e.target.value})}
                                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-primary-500"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-gray-300 text-sm font-medium mb-2">Model</label>
                                <input
                                    type="text"
                                    value={carForm.model}
                                    onChange={(e) => setCarForm({...carForm, model: e.target.value})}
                                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-primary-500"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-gray-300 text-sm font-medium mb-2">Year</label>
                                <input
                                    type="number"
                                    value={carForm.year}
                                    onChange={(e) => setCarForm({...carForm, year: parseInt(e.target.value)})}
                                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-primary-500"
                                    min="2000"
                                    max={new Date().getFullYear() + 1}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-gray-300 text-sm font-medium mb-2">Fuel Type</label>
                                <select
                                    value={carForm.fuelType}
                                    onChange={(e) => setCarForm({...carForm, fuelType: e.target.value})}
                                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-primary-500"
                                    required
                                >
                                    <option value="Petrol">Petrol</option>
                                    <option value="Diesel">Diesel</option>
                                    <option value="Electric">Electric</option>
                                    <option value="Hybrid">Hybrid</option>
                                    <option value="CNG">CNG</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-gray-300 text-sm font-medium mb-2">Seats</label>
                                <input
                                    type="number"
                                    value={carForm.seats}
                                    onChange={(e) => setCarForm({...carForm, seats: parseInt(e.target.value)})}
                                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-primary-500"
                                    min="2"
                                    max="8"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-gray-300 text-sm font-medium mb-2">Price per Day (₹)</label>
                                <input
                                    type="number"
                                    value={carForm.pricePerDay}
                                    onChange={(e) => setCarForm({...carForm, pricePerDay: parseFloat(e.target.value)})}
                                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-primary-500"
                                    min="0"
                                    step="0.01"
                                    required
                                />
                            </div>
                        </div>
                        
                        <div>
                            <label className="block text-gray-300 text-sm font-medium mb-2">Image URL</label>
                            <input
                                type="url"
                                value={carForm.image}
                                onChange={(e) => setCarForm({...carForm, image: e.target.value})}
                                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-primary-500"
                                placeholder="https://example.com/car-image.jpg"
                            />
                        </div>

                        <div className="flex items-center">
                            <input
                                type="checkbox"
                                id="availability"
                                checked={carForm.availability}
                                onChange={(e) => setCarForm({...carForm, availability: e.target.checked})}
                                className="mr-2"
                            />
                            <label htmlFor="availability" className="text-gray-300">Available for booking</label>
                        </div>

                        <div className="flex justify-end space-x-4 pt-4">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                            >
                                {isEdit ? 'Update Car' : 'Add Car'}
                            </button>
                        </div>
                    </form>
                </motion.div>
            </div>
        );
    };

    if (loading) {
        return (
            <AdminLayout>
                <div className="min-h-screen flex items-center justify-center">
                    <div className="text-center">
                        <CarLoader size="lg" className="text-primary-400 mb-6" />
                        <p className="text-white text-xl font-semibold">Loading Cars...</p>
                    </div>
                </div>
            </AdminLayout>
        );
    }

    return (
       <>
        <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-8"
                    >
                        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                            <div>
                                <h1 className="text-3xl lg:text-4xl font-bold text-white mb-2">
                                    Fleet <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-secondary-400">Management</span>
                                </h1>
                                <p className="text-gray-300">Manage your vehicle fleet and availability</p>
                            </div>
                            <button
                                onClick={() => setShowAddModal(true)}
                                className="mt-4 lg:mt-0 bg-gradient-to-r from-primary-600 to-secondary-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-primary-700 hover:to-secondary-700 transition-all duration-300 flex items-center space-x-2"
                            >
                                <FaPlus />
                                <span>Add New Car</span>
                            </button>
                        </div>
                    </motion.div>

                    {/* Filters */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6 mb-8"
                    >
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="relative">
                                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search cars..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary-500"
                                />
                            </div>
                            <div className="relative">
                                <FaFilter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                <select
                                    value={filterStatus}
                                    onChange={(e) => setFilterStatus(e.target.value)}
                                    className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:border-primary-500"
                                >
                                    <option value="all">All Cars</option>
                                    <option value="available">Available</option>
                                    <option value="unavailable">Unavailable</option>
                                </select>
                            </div>
                            <div className="relative">
                                <FaSort className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                <select
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value)}
                                    className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:border-primary-500"
                                >
                                    <option value="createdAt">Newest First</option>
                                    <option value="make">Make (A-Z)</option>
                                    <option value="pricePerDay">Price (Low to High)</option>
                                    <option value="year">Year (Newest First)</option>
                                </select>
                            </div>
                        </div>
                    </motion.div>

                    {/* Cars Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {sortedCars.map((car, index) => (
                            <motion.div
                                key={car._id}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: index * 0.1 }}
                                className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl overflow-hidden hover:bg-white/15 transition-all duration-300"
                            >
                                <div className="relative">
                                    <img
                                        src={car.image || 'https://via.placeholder.com/400x200?text=No+Image'}
                                        alt={`${car.make} ${car.model}`}
                                        className="w-full h-48 object-cover"
                                    />
                                    <div className="absolute top-4 right-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                            car.availability 
                                                ? 'bg-green-500/20 text-green-400 border border-green-500/30' 
                                                : 'bg-red-500/20 text-red-400 border border-red-500/30'
                                        }`}>
                                            {car.availability ? 'Available' : 'Unavailable'}
                                        </span>
                                    </div>
                                </div>
                                
                                <div className="p-6">
                                    <h3 className="text-white font-bold text-lg mb-2">
                                        {car.make} {car.model}
                                    </h3>
                                    
                                    <div className="grid grid-cols-2 gap-4 mb-4 text-sm text-gray-300">
                                        <div className="flex items-center">
                                            <FaCalendarAlt className="w-4 h-4 mr-2 text-blue-400" />
                                            <span>{car.year}</span>
                                        </div>
                                        <div className="flex items-center">
                                            <FaGasPump className="w-4 h-4 mr-2 text-green-400" />
                                            <span>{car.fuelType}</span>
                                        </div>
                                        <div className="flex items-center">
                                            <FaUsers className="w-4 h-4 mr-2 text-purple-400" />
                                            <span>{car.seats} seats</span>
                                        </div>
                                        <div className="flex items-center">
                                            <FaRupeeSign className="w-4 h-4 mr-2 text-yellow-400" />
                                            <span>₹{car.pricePerDay}/day</span>
                                        </div>
                                    </div>
                                    
                                    <div className="flex justify-between items-center pt-4 border-t border-white/20">
                                        <div className="flex space-x-2">
                                            <button
                                                onClick={() => openEditModal(car)}
                                                className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                                                title="Edit Car"
                                            >
                                                <FaEdit className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => toggleCarAvailability(car._id, car.availability)}
                                                className={`p-2 text-white rounded-lg transition-colors ${
                                                    car.availability 
                                                        ? 'bg-yellow-600 hover:bg-yellow-700' 
                                                        : 'bg-green-600 hover:bg-green-700'
                                                }`}
                                                title={car.availability ? 'Disable Car' : 'Enable Car'}
                                            >
                                                {car.availability ? <FaEyeSlash className="w-4 h-4" /> : <FaEye className="w-4 h-4" />}
                                            </button>
                                            <button
                                                onClick={() => handleDeleteCar(car._id)}
                                                className="p-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                                                title="Delete Car"
                                            >
                                                <FaTrash className="w-4 h-4" />
                                            </button>
                                        </div>
                                        <span className="text-xl font-bold text-primary-400">
                                            ₹{car.pricePerDay}
                                        </span>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    {sortedCars.length === 0 && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-center py-12"
                        >
                            <FaCar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                            <h3 className="text-xl font-semibold text-white mb-2">No Cars Found</h3>
                            <p className="text-gray-400">
                                {searchTerm || filterStatus !== 'all' 
                                    ? 'Try adjusting your search or filters' 
                                    : 'Get started by adding your first car to the fleet'
                                }
                            </p>
                        </motion.div>
                    )}
                {/* </div>
            </div> */}

            {/* Add Car Modal */}
            <CarModal
                show={showAddModal}
                onClose={() => {
                    setShowAddModal(false);
                    resetForm();
                }}
                onSubmit={handleAddCar}
                title="Add New Car"
            />

            {/* Edit Car Modal */}
            <CarModal
                show={showEditModal}
                onClose={() => {
                    setShowEditModal(false);
                    resetForm();
                }}
                onSubmit={handleUpdateCar}
                title="Edit Car"
                isEdit={true}
            />
       </>
    );
};

export default AdminCars;
