// Shared API base URL.
// On localhost, empty string so requests go through the Vite proxy.
// On any other host (production), point to the DigitalOcean backend.
const _host = typeof window !== 'undefined' ? window.location.hostname : '';
export const API_BASE = (_host === 'localhost' || _host === '127.0.0.1')
  ? ''
  : 'https://api.monitr.xyz';
