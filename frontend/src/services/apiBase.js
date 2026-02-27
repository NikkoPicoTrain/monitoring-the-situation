// Shared API base URL.
// In dev, empty string so requests go through the Vite proxy.
// In production, point to the DigitalOcean backend.
export const API_BASE = import.meta.env.DEV ? '' : 'https://api.monitr.xyz';
