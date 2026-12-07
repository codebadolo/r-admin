/**
 * Rubriques du back-office et rôles autorisés (CDC §5, annexe A — matrice des droits).
 * Doit rester aligné sur les RoleOperateur(...) du backend (views.py de chaque app) :
 * le backend reste l'autorité, ce fichier ne sert qu'à masquer ce qui serait refusé.
 *
 * `ecriture` : rôles pouvant agir ; `lecture` : rôles en consultation seule.
 * Administrateur et « Lecture seule » (consultation) voient toutes les rubriques.
 */
export const ROLES = {
  admin: 'Administrateur',
  gestionnaire_vendeurs: 'Gestionnaire vendeurs',
  catalogue: 'Gestionnaire catalogue',
  moderateur: 'Modérateur',
  service_client: 'Service client',
  comptable: 'Comptable',
  logistique: 'Logistique',
  marketing: 'Marketing',
  commercial: 'Commercial',
  lecture: 'Lecture seule',
};

const TOUT_LE_PERSONNEL = Object.keys(ROLES);

export const RUBRIQUES = {
  tableauDeBord: { code: 'ADM-TB', ecriture: [], lecture: TOUT_LE_PERSONNEL },
  vendeurs: { code: 'ADM-VEN', ecriture: ['gestionnaire_vendeurs'], lecture: ['service_client', 'comptable', 'catalogue'] },
  catalogue: { code: 'ADM-REF', ecriture: ['catalogue'], lecture: ['moderateur', 'service_client', 'commercial'] },
  moderation: { code: 'ADM-MOD', ecriture: ['moderateur', 'catalogue'], lecture: ['service_client'] },
  commandes: { code: 'ADM-CDE', ecriture: ['service_client'], lecture: ['comptable', 'gestionnaire_vendeurs', 'logistique'] },
  logistique: { code: 'ADM-LOG', ecriture: ['logistique'], lecture: [] },
  serviceClient: { code: 'ADM-SAV', ecriture: ['service_client'], lecture: ['comptable', 'gestionnaire_vendeurs'] },
  paiements: { code: 'ADM-FIN', ecriture: ['comptable'], lecture: ['service_client'] },
  reversements: { code: 'ADM-FIN', ecriture: ['comptable'], lecture: ['gestionnaire_vendeurs'] },
  factures: { code: 'ADM-FAC', ecriture: ['comptable'], lecture: [] },
  marketing: { code: 'ADM-MKT', ecriture: ['marketing'], lecture: [] },
  devis: { code: 'ADM-DEV', ecriture: ['commercial'], lecture: ['service_client'] },
  utilisateurs: { code: 'ADM-USR', ecriture: [], lecture: ['service_client', 'gestionnaire_vendeurs'] },
  rapports: { code: 'ADM-RAP', ecriture: [], lecture: ['comptable', 'marketing', 'gestionnaire_vendeurs', 'catalogue', 'service_client'] },
  parametres: { code: 'ADM-PAR', ecriture: [], lecture: ['comptable'] },
  journalAudit: { code: 'ADM-USR-06', ecriture: [], lecture: [] },
  // Export des données et anonymisation : administrateur seulement (contrôlé aussi par l'API)
  donneesPersonnelles: { code: 'ADM-USR-07', ecriture: ['service_client'], lecture: [] },
};

export function rolesDe(utilisateur) {
  return new Set(utilisateur?.roles_operateur || []);
}

export function estAdmin(utilisateur) {
  return Boolean(utilisateur?.is_superuser) || rolesDe(utilisateur).has('admin');
}

export function peutVoir(utilisateur, rubrique) {
  if (!utilisateur?.is_staff) return false;
  const r = RUBRIQUES[rubrique];
  if (!r) return false;
  if (estAdmin(utilisateur)) return true;
  const roles = rolesDe(utilisateur);
  // Le journal d'audit reste réservé à l'administrateur, même pour « Lecture seule ».
  if (roles.has('lecture') && rubrique !== 'journalAudit') return true;
  return [...r.ecriture, ...r.lecture].some((role) => roles.has(role));
}

export function peutModifier(utilisateur, rubrique) {
  if (!utilisateur?.is_staff) return false;
  if (estAdmin(utilisateur)) return true;
  const roles = rolesDe(utilisateur);
  return (RUBRIQUES[rubrique]?.ecriture || []).some((role) => roles.has(role));
}

export function libellesRoles(utilisateur) {
  if (utilisateur?.is_superuser && !utilisateur?.roles_operateur?.length) return ['Super-administrateur'];
  return (utilisateur?.roles_operateur || []).map((r) => ROLES[r] || r);
}
