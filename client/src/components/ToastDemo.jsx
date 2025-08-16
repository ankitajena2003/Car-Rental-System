import React from 'react';
import { toast, apiToast, carToast } from '../utils/toast';

const ToastDemo = () => {
  const demoBasicToasts = () => {
    toast.batch.sequence([
      { type: 'success', message: 'Operation completed successfully!', options: { description: 'Your data has been saved.' } },
      { type: 'info', message: 'New feature available', options: { description: 'Check out our latest updates.' } },
      { type: 'warning', message: 'Please verify your email', options: { description: 'Click the link in your inbox.' } },
      { type: 'error', message: 'Connection failed', options: { description: 'Please check your internet connection.' } }
    ], 800);
  };

  const demoQueueSystem = () => {
    // High priority toast
    toast.queue.high('error', 'Critical Error!', {
      description: 'This is a high priority message.',
      duration: 8000
    });

    // Normal priority toast
    setTimeout(() => {
      toast.queue.normal('info', 'Information', {
        description: 'This is a normal priority message.'
      });
    }, 500);

    // Low priority toast
    setTimeout(() => {
      toast.queue.low('success', 'Background task completed', {
        description: 'This is a low priority message.'
      });
    }, 1000);
  };

  const demoActionToasts = () => {
    toast.action(
      'New car available for booking!',
      'View Details',
      () => {
        toast.success('Redirecting to car details...');
      },
      {
        description: 'BMW X5 is now available for rent.',
        duration: 10000
      }
    );
  };

  const demoMultiActionToasts = () => {
    toast.multiAction(
      'Booking confirmation pending',
      [
        {
          label: 'Confirm',
          variant: 'primary',
          onClick: () => {
            toast.success('Booking confirmed!');
          }
        },
        {
          label: 'Cancel',
          variant: 'secondary',
          onClick: () => {
            toast.info('Booking cancelled');
          }
        },
        {
          label: 'Reschedule',
          variant: 'secondary',
          onClick: () => {
            toast.info('Redirecting to reschedule...');
          }
        }
      ],
      {
        duration: 15000
      }
    );
  };

  const demoPromiseToast = () => {
    const mockApiCall = () => {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          const success = Math.random() > 0.3;
          if (success) {
            resolve({ message: 'Data fetched successfully' });
          } else {
            reject(new Error('Failed to fetch data'));
          }
        }, 3000);
      });
    };

    toast.promise(
      mockApiCall(),
      {
        loading: 'Fetching your data...',
        success: 'Data loaded successfully!',
        error: 'Failed to load data'
      },
      {
        description: 'This may take a few seconds.',
        finally: () => {
          console.log('Promise operation completed');
        }
      }
    );
  };

  const demoCarToasts = () => {
    setTimeout(() => {
      carToast.bookingSuccess('BMW X5');
    }, 500);

    setTimeout(() => {
      carToast.paymentSuccess('25,000');
    }, 1500);

    setTimeout(() => {
      carToast.reminderPickup('BMW X5', 'tomorrow at 10:00 AM');
    }, 2500);

    setTimeout(() => {
      carToast.carUnavailable('Mercedes C-Class');
    }, 3500);
  };

  const demoApiToasts = () => {
    setTimeout(() => {
      apiToast.success('Profile updated successfully!');
    }, 500);

    setTimeout(() => {
      apiToast.networkError();
    }, 1500);

    setTimeout(() => {
      apiToast.unauthorized();
    }, 2500);

    setTimeout(() => {
      apiToast.serverError();
    }, 3500);
  };

  const demoCustomToast = () => {
    const CustomToastComponent = (
      <div className="flex items-center space-x-4 p-4">
        <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
          <span className="text-white text-xl">🚗</span>
        </div>
        <div>
          <h3 className="font-bold text-gray-800">Welcome to ChaloCar!</h3>
          <p className="text-sm text-gray-600">Your premium car rental experience awaits.</p>
        </div>
      </div>
    );

    toast.custom(CustomToastComponent, {
      duration: 6000
    });
  };

  const clearAllToasts = () => {
    toast.dismissAll();
  };

  return (
    <div className="max-w-4xl mx-auto p-8 bg-white rounded-lg shadow-lg">
      <h2 className="text-3xl font-bold text-center mb-8 text-gray-800">
        🎉 Enhanced Sonner Toast System Demo
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        <button
          onClick={demoBasicToasts}
          className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200"
        >
          Basic Toasts Sequence
        </button>

        <button
          onClick={demoQueueSystem}
          className="bg-purple-500 hover:bg-purple-600 text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200"
        >
          Queue System Demo
        </button>

        <button
          onClick={demoActionToasts}
          className="bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200"
        >
          Action Toast
        </button>

        <button
          onClick={demoMultiActionToasts}
          className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200"
        >
          Multi-Action Toast
        </button>

        <button
          onClick={demoPromiseToast}
          className="bg-teal-500 hover:bg-teal-600 text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200"
        >
          Promise Toast
        </button>

        <button
          onClick={demoCarToasts}
          className="bg-indigo-500 hover:bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200"
        >
          Car Rental Toasts
        </button>

        <button
          onClick={demoApiToasts}
          className="bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200"
        >
          API Response Toasts
        </button>

        <button
          onClick={demoCustomToast}
          className="bg-pink-500 hover:bg-pink-600 text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200"
        >
          Custom Toast
        </button>

        <button
          onClick={clearAllToasts}
          className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200"
        >
          Clear All Toasts
        </button>
      </div>

      <div className="bg-gray-50 p-6 rounded-lg">
        <h3 className="text-xl font-semibold mb-4 text-gray-800">Features Demonstrated:</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
          <ul className="space-y-2">
            <li>✨ Glass morphism effects with backdrop blur</li>
            <li>🎭 Enhanced animations and transitions</li>
            <li>📊 Queue management (high/normal/low priority)</li>
            <li>🎬 Batch operations (sequence/parallel)</li>
            <li>🔄 Promise-based async operations</li>
          </ul>
          <ul className="space-y-2">
            <li>🚗 Car rental specific toasts</li>
            <li>🌐 API response handling</li>
            <li>🎯 Action buttons and interactions</li>
            <li>🎨 Custom toast components</li>
            <li>⚡ Optimized performance with queue limits</li>
          </ul>
        </div>
      </div>

      <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <p className="text-blue-800 text-sm">
          💡 <strong>Tip:</strong> Open browser DevTools to see console logs and network requests.
          The glass effects work best on modern browsers with backdrop-filter support.
        </p>
      </div>
    </div>
  );
};

export default ToastDemo;
