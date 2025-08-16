import { toast as sonnerToast } from 'sonner';

// Simple toast utility using default Sonner
export const toast = {
  success: (message, options = {}) => {
    return sonnerToast.success(message, options);
  },

  custom: (message, options = {}) => {
    return sonnerToast.custom(message, options);
  },

  error: (message, options = {}) => {
    return sonnerToast.error(message, options);
  },

  warning: (message, options = {}) => {
    return sonnerToast.warning(message, options);
  },

  info: (message, options = {}) => {
    return sonnerToast.info(message, options);
  },

  loading: (message = 'Loading...', options = {}) => {
    return sonnerToast.loading(message, options);
  },

  promise: (promise, messages, options = {}) => {
    return sonnerToast.promise(promise, messages, options);
  },

  dismiss: (toastId) => {
    return sonnerToast.dismiss(toastId);
  },

  dismissAll: () => {
    return sonnerToast.dismiss();
  },

  // Action toast with single button
  action: (message, options = {}) => {
    return sonnerToast.success(message, options);
  },

  // Multi-action toast with multiple buttons
  multiAction: (message, options = {}) => {
    return sonnerToast.info(message, options);
  },

  // Queue system for different priority toasts
  queue: {
    high: (type, message, options = {}) => {
      return toast[type] ? toast[type](message, { ...options, duration: 6000 }) : toast.info(message, options);
    },
    normal: (type, message, options = {}) => {
      return toast[type] ? toast[type](message, { ...options, duration: 4000 }) : toast.info(message, options);
    },
    low: (type, message, options = {}) => {
      return toast[type] ? toast[type](message, { ...options, duration: 3000 }) : toast.info(message, options);
    }
  },

  // Batch operations
  batch: {
    sequence: (toasts) => {
      toasts.forEach((toast, index) => {
        setTimeout(() => {
          if (typeof toast === 'function') {
            toast();
          }
        }, index * 1000);
      });
    }
  }
};

// Specialized toasts for common use cases
export const apiToast = {
  // API success responses
  success: (message = 'Operation completed successfully!') => {
    return toast.success(message, {
      description: 'Your request has been processed.',
    });
  },

  // API error responses
  error: (error, defaultMessage = 'Something went wrong!') => {
    const message = error?.response?.data?.message || error?.message || defaultMessage;
    return toast.error(message, {
      description: 'Please try again or contact support if the problem persists.',
    });
  },

  // Network errors
  networkError: () => {
    return toast.error('Network Error', {
      description: 'Please check your internet connection and try again.',
      duration: 8000,
    });
  },

  // Unauthorized errors
  unauthorized: () => {
    return toast.error('Authentication Required', {
      description: 'Please log in to continue.',
      action: {
        label: 'Login',
        onClick: () => window.location.href = '/login',
      },
    });
  },

  // Server errors
  serverError: () => {
    return toast.error('Server Error', {
      description: 'Our servers are having issues. Please try again later.',
      duration: 8000,
    });
  },
};

// Car rental specific toasts
export const carToast = {
  bookingSuccess: (carName) => {
    return toast.success('Booking Confirmed!', {
      description: `Your ${carName} has been successfully booked.`,
      duration: 6000,
    });
  },

  bookingCancelled: () => {
    return toast.info('Booking Cancelled', {
      description: 'Your booking has been cancelled successfully.',
    });
  },

  paymentSuccess: (amount) => {
    return toast.success('Payment Successful!', {
      description: `₹${amount} has been charged to your account.`,
      duration: 6000,
    });
  },

  carUnavailable: (carName) => {
    return toast.warning('Car Unavailable', {
      description: `${carName} is not available for the selected dates.`,
      duration: 5000,
    });
  },

  reminderPickup: (carName, time) => {
    return toast.info('Pickup Reminder', {
      description: `Your ${carName} pickup is scheduled for ${time}.`,
      duration: 8000,
    });
  },
};

export default toast;
