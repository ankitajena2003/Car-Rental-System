// Debug utility to check environment configuration
export const debugEnvironment = () => {
  console.group('🔍 Environment Debug Information');
  console.log('Current Mode:', import.meta.env.MODE);
  console.log('Is Development:', import.meta.env.DEV);
  console.log('Is Production:', import.meta.env.PROD);
  console.log('VITE_API_BASE_URL:', import.meta.env.VITE_API_BASE_URL);
  console.log('All environment variables:', import.meta.env);
  console.groupEnd();
};

// Auto-run in development
if (import.meta.env.DEV) {
  debugEnvironment();
}
