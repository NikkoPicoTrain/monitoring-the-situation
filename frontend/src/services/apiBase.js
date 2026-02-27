// Shared API base URL.
// In dev, empty string so requests go through the Vite proxy.
// In production, VITE_API_URL must point to the backend (e.g. https://api.monitr.xyz).
export const API_BASE = import.meta.env.DEV ? '' : (import.meta.env.VITE_API_URL || '');
