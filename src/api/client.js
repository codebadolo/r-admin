import axios from 'axios';
import { API_URL } from '../config';

export const CLE_JETON = 'rohstore_jeton';

const client = axios.create({ baseURL: API_URL, headers: { 'Content-Type': 'application/json' } });

client.interceptors.request.use((config) => {
  const jeton = localStorage.getItem(CLE_JETON);
  if (jeton) config.headers.Authorization = `Token ${jeton}`;
  return config;
});

// Jeton expiré ou révoqué : on prévient l'application (AuthContext) qui renvoie vers la connexion.
client.interceptors.response.use(
  (r) => r,
  (erreur) => {
    if (erreur.response?.status === 401) {
      localStorage.removeItem(CLE_JETON);
      window.dispatchEvent(new Event('rohstore:session-expiree'));
    }
    return Promise.reject(erreur);
  }
);

/** Message lisible à partir d'une erreur DRF ({detail}, {champ: [..]}, liste…). */
export function messageErreur(erreur, defaut = 'Une erreur est survenue.') {
  const data = erreur?.response?.data;
  if (!data) return erreur?.message || defaut;
  if (typeof data === 'string') return defaut;
  if (data.detail) return String(data.detail);
  if (Array.isArray(data)) return data.join(' ');
  const premier = Object.entries(data)[0];
  if (premier) {
    const [champ, val] = premier;
    const texte = Array.isArray(val) ? val.join(' ') : String(val);
    return champ === 'non_field_errors' ? texte : `${champ} : ${texte}`;
  }
  return defaut;
}

export default client;
