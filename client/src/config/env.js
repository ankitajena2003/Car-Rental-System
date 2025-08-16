// Environment configuration
export const config = {
  // API Configuration - Force local development URL when in dev mode
  API_BASE_URL: import.meta.env.DEV 
    ? 'http://localhost:5000/api'  // Always use local server in development
    : (import.meta.env.VITE_API_BASE_URL || 'https://chalocar.onrender.com/api'), // Use env var or default in production
  
  // App Configuration
  APP_NAME: import.meta.env.VITE_APP_NAME || 'RidePe',
  APP_VERSION: import.meta.env.VITE_APP_VERSION || '1.0.0',
  
  // Environment
  NODE_ENV: import.meta.env.MODE,
  IS_DEVELOPMENT: import.meta.env.DEV,
  IS_PRODUCTION: import.meta.env.PROD,
  
  // Features
  ENABLE_DEV_TOOLS: import.meta.env.DEV,
  ENABLE_ANALYTICS: import.meta.env.PROD,
};

// Validation function to ensure required env vars are present
export const validateConfig = () => {
  const requiredVars = ['API_BASE_URL'];
  const missing = requiredVars.filter(varName => !config[varName]);
  
  if (missing.length > 0) {
    console.error('Missing required environment variables:', missing);
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
  
  return true;
};

// Debug function for development
export const logConfig = () => {
  if (config.IS_DEVELOPMENT) {
    console.group('🔧 Environment Configuration');
    console.log('API Base URL:', config.API_BASE_URL);
    console.log('VITE_API_BASE_URL:', import.meta.env.VITE_API_BASE_URL);
    console.log('DEV mode:', import.meta.env.DEV);
    console.log('App Name:', config.APP_NAME);
    console.log('App Version:', config.APP_VERSION);
    console.log('Environment:', config.NODE_ENV);
    console.groupEnd();
  }
};

// Auto-log config in development
if (config.IS_DEVELOPMENT) {
  logConfig();
}

export default config;
