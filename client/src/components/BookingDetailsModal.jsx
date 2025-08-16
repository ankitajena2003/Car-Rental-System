import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes, FaEnvelope } from 'react-icons/fa';

const BookingDetailsModal = ({ isOpen, onClose, receipt, onEmailReceipt }) => {
    if (!isOpen || !receipt) return null;
    console.log(receipt, "**************************")
    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                />
                
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    className="relative bg-gradient-to-br from-gray-900 to-gray-800 border border-white/10 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden"
                >
                    {/* Header */}
                    <div className="relative p-6 pb-4 border-b border-white/10">
                        <button
                            onClick={onClose}
                            className="absolute right-4 top-4 text-gray-400 hover:text-white transition-colors"
                        >
                            <FaTimes className="w-5 h-5" />
                        </button>
                        <h2 className="text-2xl font-bold text-white">Booking Details</h2>
                        <p className="text-gray-400 mt-1">Receipt #{receipt.receiptNumber}</p>
                    </div>

                    {/* Content */}
                    <div className="p-6 space-y-6">
                        {/* Vehicle Details */}
                        <div className="bg-white/5 rounded-xl p-4">
                            <h3 className="text-lg font-semibold text-white mb-3">Vehicle Information</h3>
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <p className="text-gray-400">Vehicle</p>
                                    <p className="text-white font-medium">{`${receipt.vehicle.make} ${receipt.vehicle.model}`}</p>
                                </div>
                                <div>
                                    <p className="text-gray-400">Status</p>
                                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                                        receipt.booking.status === 'approved' ? 'bg-green-500/20 text-green-400' :
                                        receipt.booking.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                                        'bg-red-500/20 text-red-400'
                                    }`}>
                                        {receipt.booking.status.toUpperCase()}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Customer Details */}
                        <div className="bg-white/5 rounded-xl p-4">
                            <h3 className="text-lg font-semibold text-white mb-3">Customer Information</h3>
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <p className="text-gray-400">Name</p>
                                    <p className="text-white font-medium">{receipt.customer.name}</p>
                                </div>
                                <div>
                                    <p className="text-gray-400">Mobile</p>
                                    <p className="text-white font-medium">{receipt.customer.mobile}</p>
                                </div>
                                <div>
                                    <p className="text-gray-400">Email</p>
                                    <p className="text-white font-medium">{receipt.customer.email}</p>
                                </div>
                                <div>
                                    <p className="text-gray-400">Location</p>
                                    <p className="text-white font-medium">{receipt.customer.location}</p>
                                </div>
                            </div>
                        </div>

                        {/* Booking Details */}
                        <div className="bg-white/5 rounded-xl p-4">
                            <h3 className="text-lg font-semibold text-white mb-3">Booking Information</h3>
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <p className="text-gray-400">Pickup Date</p>
                                    <p className="text-white font-medium">
                                        {new Date(receipt.booking.pickupDateTime).toLocaleDateString()} at {' '}
                                        {new Date(receipt.booking.pickupDateTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-gray-400">Return Date</p>
                                    <p className="text-white font-medium">
                                        {new Date(receipt.booking.returnDateTime).toLocaleDateString()} at {' '}
                                        {new Date(receipt.booking.returnDateTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-gray-400">Duration</p>
                                    <p className="text-white font-medium">{receipt.booking.duration} day(s)</p>
                                </div>
                                <div>
                                    <p className="text-gray-400">Total Amount</p>
                                    <p className="text-primary-400 font-bold">₹{receipt.booking.totalAmount.toLocaleString()}</p>
                                </div>
                            </div>
                        </div>

                        {/* Special Requests */}
                        {receipt.booking.specialRequests && (
                            <div className="bg-white/5 rounded-xl p-4">
                                <h3 className="text-lg font-semibold text-white mb-2">Special Requests</h3>
                                <p className="text-gray-300 text-sm">{receipt.booking.specialRequests}</p>
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="p-6 pt-4 border-t border-white/10">
                        <button
                            onClick={() => onEmailReceipt(receipt.bookingId)}
                            className="w-full bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 text-white py-3 px-4 rounded-xl font-medium transition-all duration-300 flex items-center justify-center space-x-2"
                        >
                            <FaEnvelope />
                            <span>Email PDF Receipt</span>
                        </button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default BookingDetailsModal;