import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FaTimes,
    FaCar,
    FaCalendarAlt,
    FaClock,
    FaUser,
    FaEnvelope,
    FaPhone,
    FaMapMarkerAlt,
    FaRupeeSign,
    FaCheck,
    FaSpinner
} from 'react-icons/fa';
import { toast } from '../utils/toast';
import { createBooking } from '../services/api';

const BookingModal = ({ isOpen, onClose, car }) => {
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        mobile: '',
        location: '',
        pickupDateTime: '',
        returnDateTime: '',
        specialRequests: ''
    });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [step, setStep] = useState(1);

    // Load user data from localStorage
    useEffect(() => {
        const userData = localStorage.getItem('user');
        if (userData) {
            const user = JSON.parse(userData);
            setFormData(prev => ({
                ...prev,
                fullName: user.name || '',
                email: user.email || ''
            }));
        }
    }, []);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        // Clear error when user starts typing
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const validateForm = () => {
        const newErrors = {};
        
        if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required';
        if (!formData.email.trim()) newErrors.email = 'Email is required';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Please enter a valid email';
        if (!formData.mobile.trim()) newErrors.mobile = 'Mobile number is required';
        else if (!/^\+?[\d\s-()]{10,}$/.test(formData.mobile)) newErrors.mobile = 'Please enter a valid mobile number';
        if (!formData.location.trim()) newErrors.location = 'Pickup location is required';
        if (!formData.pickupDateTime) newErrors.pickupDateTime = 'Pickup date and time is required';
        if (!formData.returnDateTime) newErrors.returnDateTime = 'Return date and time is required';

        // Validate dates
        if (formData.pickupDateTime && formData.returnDateTime) {
            const pickupDate = new Date(formData.pickupDateTime);
            const returnDate = new Date(formData.returnDateTime);
            const now = new Date();

            if (pickupDate <= now) {
                newErrors.pickupDateTime = 'Pickup time must be in the future';
            }
            if (returnDate <= pickupDate) {
                newErrors.returnDateTime = 'Return time must be after pickup time';
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const calculateDuration = () => {
        if (!formData.pickupDateTime || !formData.returnDateTime) return 0;
        const pickup = new Date(formData.pickupDateTime);
        const returnDate = new Date(formData.returnDateTime);
        const diffTime = returnDate - pickup;
        
        // Calculate duration in hours first
        const diffHours = diffTime / (1000 * 60 * 60);
        
        // If less than 24 hours, charge for 1 day minimum
        // If more than 24 hours, calculate days and round up
        const diffDays = Math.max(1, Math.ceil(diffHours / 24));
        
        return diffDays;
    };

    const calculateTotal = () => {
        const days = calculateDuration();
        return days * (car?.pricePerDay || 0);
    };

    const handleNextStep = () => {
        if (step === 1) {
            const basicFields = ['fullName', 'email', 'mobile', 'location'];
            let hasErrors = false;
            const newErrors = {};
            
            basicFields.forEach(field => {
                if (!formData[field].trim()) {
                    const fieldName = field === 'fullName' ? 'full name' : 
                                     field === 'mobile' ? 'mobile number' : field;
                    newErrors[field] = `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)} is required`;
                    hasErrors = true;
                }
            });

            // Email validation
            if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
                newErrors.email = 'Please enter a valid email';
                hasErrors = true;
            }

            // Mobile validation
            if (formData.mobile && !/^\+?[\d\s-()]{10,}$/.test(formData.mobile)) {
                newErrors.mobile = 'Please enter a valid mobile number';
                hasErrors = true;
            }
            
            setErrors(newErrors);
            
            if (!hasErrors) {
                setStep(2);
            }
        } else if (step === 2) {
            const dateErrors = {};
            let hasDateErrors = false;

            if (!formData.pickupDateTime) {
                dateErrors.pickupDateTime = 'Pickup date and time is required';
                hasDateErrors = true;
            }
            if (!formData.returnDateTime) {
                dateErrors.returnDateTime = 'Return date and time is required';
                hasDateErrors = true;
            }

            // Validate dates if both are provided
            if (formData.pickupDateTime && formData.returnDateTime) {
                const pickupDate = new Date(formData.pickupDateTime);
                const returnDate = new Date(formData.returnDateTime);
                const now = new Date();

                if (pickupDate <= now) {
                    dateErrors.pickupDateTime = 'Pickup time must be in the future';
                    hasDateErrors = true;
                }
                if (returnDate <= pickupDate) {
                    dateErrors.returnDateTime = 'Return time must be after pickup time';
                    hasDateErrors = true;
                }
            }

            setErrors(prev => ({ ...prev, ...dateErrors }));

            if (!hasDateErrors) {
                setStep(3);
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!validateForm()) return;

        setLoading(true);
        const loadingToast = toast.loading('Creating your booking...', {
            description: 'Please wait while we process your request'
        });

        try {
            const bookingData = {
                car: car._id,
                ...formData,
                totalAmount: calculateTotal()
            };

            await createBooking(bookingData);
            
            toast.dismiss(loadingToast);
            toast.success('Booking Created Successfully!', {
                description: `Your ${car.make} ${car.model} booking is now pending approval. You'll receive a confirmation email shortly.`,
                duration: 8000
            });

            // Send email notification (this would be handled by the backend)
            setTimeout(() => {
                toast.info('Confirmation Email Sent', {
                    description: 'Check your inbox for booking details and next steps.',
                    duration: 6000
                });
            }, 2000);

            onClose();
            // Optionally redirect to my bookings
            setTimeout(() => {
                window.location.href = '/my-bookings';
            }, 3000);

        } catch (error) {
            toast.dismiss(loadingToast);
            console.error('Booking error:', error);
            
            const errorMessage = error.response?.data?.message || 'Failed to create booking. Please try again.';
            toast.error('Booking Failed', {
                description: errorMessage,
                duration: 8000
            });
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setFormData({
            fullName: '',
            email: '',
            mobile: '',
            location: '',
            pickupDateTime: '',
            returnDateTime: '',
            specialRequests: ''
        });
        setErrors({});
        setStep(1);
    };

    const handleClose = () => {
        resetForm();
        onClose();
    };

    if (!car) return null;

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl"
                    >
                        {/* Header */}
                        <div className="bg-gradient-to-r from-primary-600 to-secondary-600 text-white p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h2 className="text-2xl font-bold">Book Your Ride</h2>
                                    <p className="text-blue-100">Complete your booking in {step} of 3 steps</p>
                                </div>
                                <button
                                    onClick={handleClose}
                                    className="text-white hover:text-gray-200 transition-colors"
                                >
                                    <FaTimes className="w-6 h-6" />
                                </button>
                            </div>
                            
                            {/* Progress Bar */}
                            <div className="mt-4">
                                <div className="flex justify-between text-sm mb-2">
                                    <span className={step >= 1 ? 'text-white' : 'text-blue-200'}>Personal Details</span>
                                    <span className={step >= 2 ? 'text-white' : 'text-blue-200'}>Booking Details</span>
                                    <span className={step >= 3 ? 'text-white' : 'text-blue-200'}>Confirmation</span>
                                </div>
                                <div className="w-full bg-blue-300/30 rounded-full h-2">
                                    <div 
                                        className="bg-white h-2 rounded-full transition-all duration-500"
                                        style={{ width: `${(step / 3) * 100}%` }}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="overflow-y-auto max-h-[calc(90vh-140px)]">
                            <form onSubmit={handleSubmit} className="p-6">
                                {/* Car Details Card */}
                                <div className="bg-gray-50 rounded-xl p-4 mb-6">
                                    <div className="flex items-center space-x-4">
                                        <img 
                                            src={car.image} 
                                            alt={`${car.make} ${car.model}`}
                                            className="w-20 h-20 object-cover rounded-lg"
                                        />
                                        <div className="flex-1">
                                            <h3 className="text-xl font-bold text-gray-800">{car.make} {car.model}</h3>
                                            <div className="text-gray-600 text-sm space-y-1">
                                                <p>Year: {car.year} | Fuel: {car.fuelType} | Seats: {car.seats}</p>
                                                <div className="flex items-center space-x-2">
                                                    <FaRupeeSign className="w-4 h-4 text-green-600" />
                                                    <span className="font-semibold text-green-600">₹{car.pricePerDay}/day</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Step 1: Personal Details */}
                                {step === 1 && (
                                    <motion.div
                                        initial={{ opacity: 0, x: 50 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        className="space-y-6"
                                    >
                                        <h3 className="text-xl font-semibold text-gray-800 mb-4">Personal Information</h3>
                                        
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div>
                                                <label className="block text-gray-700 font-medium mb-2">
                                                    <FaUser className="inline w-4 h-4 mr-2 text-gray-500" />
                                                    Full Name *
                                                </label>
                                                <input
                                                    type="text"
                                                    name="fullName"
                                                    value={formData.fullName}
                                                    onChange={handleInputChange}
                                                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 ${errors.fullName ? 'border-red-500' : 'border-gray-300'}`}
                                                    placeholder="Enter your full name"
                                                />
                                                {errors.fullName && <p className="text-red-500 text-sm mt-1">{errors.fullName}</p>}
                                            </div>

                                            <div>
                                                <label className="block text-gray-700 font-medium mb-2">
                                                    <FaEnvelope className="inline w-4 h-4 mr-2 text-gray-500" />
                                                    Email Address *
                                                </label>
                                                <input
                                                    type="email"
                                                    name="email"
                                                    value={formData.email}
                                                    onChange={handleInputChange}
                                                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 ${errors.email ? 'border-red-500' : 'border-gray-300'}`}
                                                    placeholder="Enter your email"
                                                />
                                                {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
                                            </div>

                                            <div>
                                                <label className="block text-gray-700 font-medium mb-2">
                                                    <FaPhone className="inline w-4 h-4 mr-2 text-gray-500" />
                                                    Mobile Number *
                                                </label>
                                                <input
                                                    type="tel"
                                                    name="mobile"
                                                    value={formData.mobile}
                                                    onChange={handleInputChange}
                                                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 ${errors.mobile ? 'border-red-500' : 'border-gray-300'}`}
                                                    placeholder="Enter your mobile number"
                                                />
                                                {errors.mobile && <p className="text-red-500 text-sm mt-1">{errors.mobile}</p>}
                                            </div>

                                            <div>
                                                <label className="block text-gray-700 font-medium mb-2">
                                                    <FaMapMarkerAlt className="inline w-4 h-4 mr-2 text-gray-500" />
                                                    Pickup Location *
                                                </label>
                                                <input
                                                    type="text"
                                                    name="location"
                                                    value={formData.location}
                                                    onChange={handleInputChange}
                                                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 ${errors.location ? 'border-red-500' : 'border-gray-300'}`}
                                                    placeholder="Enter pickup location"
                                                />
                                                {errors.location && <p className="text-red-500 text-sm mt-1">{errors.location}</p>}
                                            </div>
                                        </div>
                                    </motion.div>
                                )}

                                {/* Step 2: Booking Details */}
                                {step === 2 && (
                                    <motion.div
                                        initial={{ opacity: 0, x: 50 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        className="space-y-6"
                                    >
                                        <h3 className="text-xl font-semibold text-gray-800 mb-4">Booking Details</h3>
                                        
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div>
                                                <label className="block text-gray-700 font-medium mb-2">
                                                    <FaCalendarAlt className="inline w-4 h-4 mr-2 text-gray-500" />
                                                    Pickup Date & Time *
                                                </label>
                                                <input
                                                    type="datetime-local"
                                                    name="pickupDateTime"
                                                    value={formData.pickupDateTime}
                                                    onChange={handleInputChange}
                                                    min={new Date().toISOString().slice(0, 16)}
                                                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 ${errors.pickupDateTime ? 'border-red-500' : 'border-gray-300'}`}
                                                />
                                                {errors.pickupDateTime && <p className="text-red-500 text-sm mt-1">{errors.pickupDateTime}</p>}
                                            </div>

                                            <div>
                                                <label className="block text-gray-700 font-medium mb-2">
                                                    <FaCalendarAlt className="inline w-4 h-4 mr-2 text-gray-500" />
                                                    Return Date & Time *
                                                </label>
                                                <input
                                                    type="datetime-local"
                                                    name="returnDateTime"
                                                    value={formData.returnDateTime}
                                                    onChange={handleInputChange}
                                                    min={formData.pickupDateTime}
                                                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 ${errors.returnDateTime ? 'border-red-500' : 'border-gray-300'}`}
                                                />
                                                {errors.returnDateTime && <p className="text-red-500 text-sm mt-1">{errors.returnDateTime}</p>}
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-gray-700 font-medium mb-2">
                                                Special Requests (Optional)
                                            </label>
                                            <textarea
                                                name="specialRequests"
                                                value={formData.specialRequests}
                                                onChange={handleInputChange}
                                                rows="3"
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                                                placeholder="Any special requests or requirements..."
                                            />
                                        </div>

                                        {/* Pricing Summary */}
                                        {formData.pickupDateTime && formData.returnDateTime && (
                                            <div className="bg-gradient-to-r from-primary-50 to-secondary-50 rounded-xl p-6">
                                                <h4 className="font-semibold text-gray-800 mb-4">Booking Summary</h4>
                                                <div className="space-y-2 text-sm">
                                                    <div className="flex justify-between">
                                                        <span>Duration:</span>
                                                        <span className="font-medium">{calculateDuration()} day(s)</span>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <span>Rate per day:</span>
                                                        <span className="font-medium">₹{car.pricePerDay}</span>
                                                    </div>
                                                    <div className="border-t pt-2 flex justify-between text-lg font-bold">
                                                        <span>Total Amount:</span>
                                                        <span className="text-primary-600">₹{calculateTotal().toLocaleString()}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </motion.div>
                                )}

                                {/* Step 3: Confirmation */}
                                {step === 3 && (
                                    <motion.div
                                        initial={{ opacity: 0, x: 50 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        className="space-y-6"
                                    >
                                        <div className="text-center">
                                            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                                <FaCheck className="w-8 h-8 text-green-600" />
                                            </div>
                                            <h3 className="text-xl font-semibold text-gray-800 mb-2">Confirm Your Booking</h3>
                                            <p className="text-gray-600">Please review your booking details before confirming</p>
                                        </div>

                                        {/* Booking Review */}
                                        <div className="bg-gray-50 rounded-xl p-6 space-y-4">
                                            <div className="grid grid-cols-2 gap-4 text-sm">
                                                <div>
                                                    <span className="text-gray-600">Customer:</span>
                                                    <p className="font-medium">{formData.fullName}</p>
                                                </div>
                                                <div>
                                                    <span className="text-gray-600">Contact:</span>
                                                    <p className="font-medium">{formData.mobile}</p>
                                                </div>
                                                <div>
                                                    <span className="text-gray-600">Pickup:</span>
                                                    <p className="font-medium">{new Date(formData.pickupDateTime).toLocaleString()}</p>
                                                </div>
                                                <div>
                                                    <span className="text-gray-600">Return:</span>
                                                    <p className="font-medium">{new Date(formData.returnDateTime).toLocaleString()}</p>
                                                </div>
                                                <div>
                                                    <span className="text-gray-600">Location:</span>
                                                    <p className="font-medium">{formData.location}</p>
                                                </div>
                                                <div>
                                                    <span className="text-gray-600">Total:</span>
                                                    <p className="font-bold text-primary-600 text-lg">₹{calculateTotal().toLocaleString()}</p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                            <h4 className="font-medium text-blue-800 mb-2">Important Notes:</h4>
                                            <ul className="text-blue-700 text-sm space-y-1">
                                                <li>• Your booking will be pending approval from our team</li>
                                                <li>• You'll receive a confirmation email with booking details</li>
                                                <li>• Payment will be collected upon pickup</li>
                                                <li>• Free cancellation up to 24 hours before pickup</li>
                                            </ul>
                                        </div>
                                    </motion.div>
                                )}

                                {/* Footer Buttons */}
                                <div className="flex justify-between mt-8 pt-6 border-t">
                                    <button
                                        type="button"
                                        onClick={step > 1 ? () => setStep(step - 1) : handleClose}
                                        className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                                    >
                                        {step > 1 ? 'Previous' : 'Cancel'}
                                    </button>
                                    
                                    {step < 3 ? (
                                        <button
                                            type="button"
                                            onClick={handleNextStep}
                                            className="px-8 py-3 bg-gradient-to-r from-primary-600 to-secondary-600 text-white rounded-lg hover:from-primary-700 hover:to-secondary-700 transition-all duration-300"
                                        >
                                            Next Step
                                        </button>
                                    ) : (
                                        <button
                                            type="submit"
                                            disabled={loading}
                                            className="px-8 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg hover:from-green-700 hover:to-green-800 transition-all duration-300 disabled:opacity-50 flex items-center space-x-2"
                                        >
                                            {loading ? (
                                                <>
                                                    <FaSpinner className="animate-spin" />
                                                    <span>Processing...</span>
                                                </>
                                            ) : (
                                                <>
                                                    <FaCheck />
                                                    <span>Confirm Booking</span>
                                                </>
                                            )}
                                        </button>
                                    )}
                                </div>
                            </form>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default BookingModal;
