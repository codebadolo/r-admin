/** URL de l'API Django (r-backend). Surcharger avec REACT_APP_API_URL dans .env. */
export const API_URL = (process.env.REACT_APP_API_URL || 'http://127.0.0.1:8004/api').replace(/\/$/, '');
