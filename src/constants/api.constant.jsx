// Use environment variable if available, otherwise default to production API
export const BASEURL = import.meta.env.VITE_API_BASE_URL || 'https://api.melcomtravels.com'
// For local development, set VITE_API_BASE_URL=http://localhost:4000 in .env file