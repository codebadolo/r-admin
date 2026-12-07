/**
 * Endpoints du back-office (r-backend, espace /api/admin/ et comptes).
 * Toutes les listes DRF sont paginées : { count, next, previous, results }.
 */
import client from './client';

export const auth = {
  // Personnel avec double authentification : 1er appel → { double_authentification }, 2e appel avec code_2fa → session
  connexion: (identifiant, mot_de_passe, code_2fa) => client.post('/comptes/connexion/', {
    identifiant, mot_de_passe, ...(code_2fa ? { code_2fa } : {}),
  }).then((r) => r.data),
  deconnexion: () => client.post('/comptes/deconnexion/'),
  moi: () => client.get('/comptes/moi/').then((r) => r.data),
};

export const tableauDeBord = (jours = 30) => client.get('/admin/tableau-de-bord/', { params: { jours } }).then((r) => r.data);

export const notifications = {
  compteur: () => client.get('/notifications/compteur/').then((r) => r.data.non_lues),
  liste: (params) => client.get('/notifications/', { params }).then((r) => r.data),
  toutLire: () => client.post('/notifications/tout-lire/'),
};

/** Chemins des listes génériques (utilisés par ListeBackOffice). */
export const LISTES = {
  vendeurs: '/admin/vendeurs/',
  commandes: '/admin/commandes/',
  paiements: '/admin/paiements/',
  remboursements: '/admin/remboursements/',
  reclamations: '/admin/reclamations/',
  tickets: '/admin/tickets/',
  journalAudit: '/referentiels/journal-audit/',
};

export const listeAlertesCommandes = () => client.get('/admin/commandes/alertes/').then((r) => r.data);

export const lister = (chemin, params) => client.get(chemin, { params }).then((r) => r.data);

export const CHEMINS = {
  produits: '/admin/produits/',
  offres: '/admin/offres/',
  categories: '/catalogue/categories/',
  marques: '/catalogue/marques/',
  typesProduits: '/catalogue/types-produits/',
  caracteristiques: '/catalogue/caracteristiques/',
  synonymes: '/admin/synonymes/',
  redirections: '/admin/redirections-recherche/',
  termesInterdits: '/admin/termes-interdits/',
  recherchesSansResultat: '/admin/recherches-sans-resultat/',
  moderation: '/admin/moderation/',
  messagesSignales: '/admin/messages-signales/',
  newsletter: '/admin/newsletter/abonnes/',
  demandesDonnees: '/admin/demandes-donnees/',
  modesLivraison: '/admin/modes-livraison-defaut/',
  transporteurs: '/livraison/transporteurs/',
  pointsRelais: '/livraison/points-relais/',
  factures: '/admin/factures/',
  cycles: '/admin/cycles-reversement/',
  tauxCommission: '/admin/taux-commission/',
  derogations: '/admin/derogations-commission/',
  promotions: '/admin/promotions/',
  codesPromo: '/admin/codes-promo/',
  devis: '/admin/devis/',
  utilisateurs: '/comptes/admin/utilisateurs/',
  entreprises: '/admin/entreprises/',
  personnel: '/admin/personnel/',
  parametres: '/referentiels/parametres/',
  villes: '/referentiels/villes/',
  quartiers: '/referentiels/quartiers/',
  motifs: '/referentiels/motifs/',
  formesJuridiques: '/referentiels/formes-juridiques/',
  regimesFiscaux: '/referentiels/regimes-fiscaux/',
  divisionsFiscales: '/referentiels/divisions-fiscales/',
  documentsLegaux: '/referentiels/documents-legaux/',
  vendeurs: '/admin/vendeurs/',
  commandes: '/admin/commandes/',
  reclamations: '/admin/reclamations/',
  tickets: '/admin/tickets/',
  paiements: '/admin/paiements/',
  remboursements: '/admin/remboursements/',
};

/** Appels génériques REST (détail, création, modification, suppression, action). */
export const api = {
  lire: (chemin, id) => client.get(`${chemin}${id}/`).then((r) => r.data),
  creer: (chemin, donnees) => client.post(chemin, donnees).then((r) => r.data),
  modifier: (chemin, id, donnees) => client.patch(`${chemin}${id}/`, donnees).then((r) => r.data),
  supprimer: (chemin, id) => client.delete(`${chemin}${id}/`),
  action: (chemin, id, nom, donnees = {}) => client.post(`${chemin}${id ? `${id}/` : ''}${nom}/`, donnees).then((r) => r.data),
  get: (chemin, params) => client.get(chemin, { params }).then((r) => r.data),
};

export const rapports = {
  liste: () => client.get('/admin/rapports/').then((r) => r.data),
  produire: (code, params) => client.get(`/admin/rapports/${code}/`, { params }).then((r) => r.data),
};

/** Téléchargement d'un fichier produit par l'API (CSV…), avec le jeton de la session. */
export async function telecharger(chemin, params, nomFichier) {
  const r = await client.get(chemin, { params, responseType: 'blob' });
  const url = URL.createObjectURL(r.data);
  const a = document.createElement('a');
  a.href = url;
  a.download = nomFichier;
  a.click();
  URL.revokeObjectURL(url);
}

export const compteVendeur = (id) => client.get(`/admin/comptes-vendeurs/${id}/`).then((r) => r.data);
