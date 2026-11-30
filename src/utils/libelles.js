/** Libellés et couleurs des statuts (repris des TextChoices du backend). */
const options = (obj) => Object.entries(obj).map(([value, [label]]) => ({ value, label }));

export const STATUTS_VENDEUR = {
  candidature: ['Candidature', 'default'], essai: ["En période d'essai", 'blue'], actif: ['Actif', 'green'],
  restreint: ['Restreint', 'orange'], suspendu: ['Suspendu', 'red'], ferme: ['Fermé', 'default'],
};
export const STATUTS_CANDIDATURE = {
  brouillon: ['Brouillon', 'default'], envoyee: ['Envoyée', 'blue'], examen: ["En cours d'examen", 'processing'],
  complements: ['Compléments demandés', 'orange'], validee: ['Validée', 'green'], refusee: ['Refusée', 'red'],
};
export const STATUTS_SOUS_COMMANDE = {
  attente_paiement: ['En attente de paiement', 'default'], payee: ['Payée', 'blue'], acceptee: ['Acceptée', 'cyan'],
  refusee: ['Refusée', 'red'], expiree: ['Expirée', 'default'], annulee: ['Annulée', 'default'],
  expediee: ['Expédiée', 'geekblue'], en_livraison: ['En livraison', 'geekblue'],
  disponible_retrait: ['Disponible au retrait', 'purple'], echec_livraison: ['Échec de livraison', 'volcano'],
  livree: ['Livrée', 'green'], en_litige: ['En litige', 'magenta'], cloturee: ['Clôturée', 'green'],
  remboursee: ['Remboursée', 'gold'],
};
export const STATUTS_PAIEMENT_COMMANDE = {
  en_attente: ['En attente', 'default'], payee: ['Payée', 'green'], a_la_livraison: ['À la livraison', 'blue'],
  expiree: ['Expirée', 'default'], remboursee: ['Remboursée', 'gold'],
  partiellement_remboursee: ['Partiellement remboursée', 'gold'],
};
export const MOYENS_PAIEMENT_COMMANDE = {
  mobile_money: ['Mobile Money'], carte: ['Carte bancaire'], virement: ['Virement bancaire'],
  livraison: ['Paiement à la livraison'], bon_commande: ['Bon de commande administratif'],
};
export const STATUTS_PAIEMENT = {
  initie: ['Initié', 'default'], en_attente: ['En attente', 'processing'], reussi: ['Réussi', 'green'],
  echoue: ['Échoué', 'red'], expire: ['Expiré', 'default'], rembourse_partiel: ['Remboursé partiellement', 'gold'],
  rembourse: ['Remboursé', 'gold'],
};
export const MOYENS_PAIEMENT = {
  mobile_money: ['Mobile Money'], carte: ['Carte bancaire'], virement: ['Virement'], depot: ['Dépôt'],
  livraison: ['À la livraison'],
};
export const OPERATEURS_MOBILE = {
  orange: ['Orange Money'], moov: ['Moov Money'], telecel: ['Telecel Money'], coris: ['Coris Money'], wave: ['Wave'],
};
export const STATUTS_RECLAMATION = {
  ouverte: ['Ouverte', 'blue'], attente_vendeur: ['En attente du vendeur', 'orange'],
  proposition: ['Proposition du vendeur', 'cyan'], retour_en_cours: ['Retour en cours', 'geekblue'],
  mediation: ['En médiation RohStore', 'magenta'], resolue: ['Résolue', 'green'], rejetee: ['Rejetée', 'red'],
  fermee: ['Fermée', 'default'],
};
export const MOTIFS_RECLAMATION = {
  non_recu: ['Non reçu'], endommage: ['Produit endommagé'], non_conforme: ['Non conforme à la description'],
  defectueux: ['Produit défectueux'], manquant: ['Article manquant'], erreur: ['Erreur de produit'],
  retractation: ["Rétractation / changement d'avis"],
};

export const STATUTS_PRODUIT = {
  brouillon: ['Brouillon', 'default'], moderation: ['En attente de modération', 'orange'], publiee: ['Publiée', 'green'],
  refusee: ['Refusée', 'red'], desactivee: ['Désactivée', 'default'], fusionnee: ['Fusionnée', 'purple'],
};
export const STATUTS_OFFRE = {
  en_attente: ['En attente de validation', 'orange'], active: ['Active', 'green'], refusee: ['Refusée', 'red'],
  rupture: ['Rupture', 'volcano'], desactivee: ['Désactivée', 'default'], masquee: ["Masquée par l'opérateur", 'magenta'],
};
export const ETATS_PRODUIT = {
  neuf: ['Neuf'], recond_a: ['Reconditionné A'], recond_b: ['Reconditionné B'], recond_c: ['Reconditionné C'], occasion: ['Occasion'],
};
export const STATUTS_MODERATION = { en_attente: ['En attente', 'orange'], publie: ['Publié', 'green'], refuse: ['Refusé', 'red'] };
export const STATUTS_TICKET = {
  nouveau: ['Nouveau', 'blue'], en_cours: ['En cours', 'processing'], attente_client: ['En attente du client', 'orange'],
  attente_vendeur: ['En attente du vendeur', 'orange'], resolu: ['Résolu', 'green'], ferme: ['Fermé', 'default'],
};
export const PRIORITES = { basse: ['Basse', 'default'], normale: ['Normale', 'blue'], haute: ['Haute', 'red'] };
export const CANAUX = { formulaire: ['Formulaire'], email: ['E-mail'], whatsapp: ['WhatsApp'], telephone: ['Téléphone'] };
export const STATUTS_REMBOURSEMENT = {
  a_valider: ['À valider', 'orange'], en_cours: ['En cours', 'processing'], execute: ['Exécuté', 'green'], echoue: ['Échoué', 'red'],
};
export const MOYENS_REMBOURSEMENT = { origine: ["Moyen d'origine"], mobile_money: ['Mobile Money'], avoir: ['Avoir'] };
export const STATUTS_CYCLE = {
  calcule: ['Calculé (à revoir)', 'orange'], valide: ['Validé', 'blue'], execute: ['Exécuté', 'green'], annule: ['Annulé', 'default'],
};
export const STATUTS_REVERSEMENT = {
  programme: ['Programmé', 'default'], en_cours: ['En cours', 'processing'], paye: ['Payé', 'green'], echoue: ['Échoué', 'red'],
};
export const TYPES_FACTURE = { vente: ['Facture de vente', 'blue'], avoir: ['Avoir', 'gold'], commission: ['Facture de commission', 'purple'] };
export const CERTIFICATIONS = { en_attente: ['En attente', 'orange'], certifiee: ['Certifiée', 'green'], echec: ['Échec', 'red'] };
export const STATUTS_DEVIS = {
  a_repondre: ['À répondre', 'orange'], envoye: ['Envoyé', 'blue'], modification_demandee: ['Modification demandée', 'magenta'],
  accepte: ['Accepté', 'green'], refuse: ['Refusé', 'red'], expire: ['Expiré', 'default'], remplace: ['Remplacé', 'default'],
  repris: ['Repris par RohStore', 'purple'],
};
export const TYPES_REMISE = { pourcentage: ['Pourcentage'], montant: ['Montant (FCFA HT)'], livraison: ['Livraison offerte'] };
export const STATUTS_DOCUMENT = { en_attente: ['En attente', 'orange'], valide: ['Validé', 'green'], refuse: ['Refusé', 'red'], expire: ['Expiré', 'default'] };
export const TYPES_DOCUMENT_VENDEUR = {
  rccm: ['Extrait RCCM'], ifu: ['Attestation IFU'], id_recto: ["Pièce d'identité (recto)"], id_verso: ["Pièce d'identité (verso)"],
  justif_reversement: ['Justificatif du compte de reversement'], agrement: ['Attestation de distributeur agréé'], autre: ['Autre'],
};
export const STATUTS_COMPTE_REVERSEMENT = {
  en_validation: ['En validation', 'orange'], actif: ['Actif', 'green'], refuse: ['Refusé', 'red'], remplace: ['Remplacé', 'default'],
};
export const ROLES_EQUIPE_VENDEUR = {
  gerant: ['Gérant'], catalogue: ['Catalogue'], commandes: ['Commandes'], comptabilite: ['Comptabilité'], lecteur: ['Lecteur'],
};
export const SECTEURS = {
  entreprise: ['Entreprise'], ong: ['ONG'], administration: ['Administration'], enseignement: ['Établissement scolaire'], autre: ['Autre'],
};
export const TYPES_ECRITURE = {
  vente: ['Vente'], commission: ['Commission'], frais_paiement: ['Frais de paiement'], frais_livraison: ['Frais de livraison'],
  remboursement: ['Remboursement'], ajustement: ['Ajustement'], penalite: ['Pénalité'], abonnement: ['Abonnement'],
  encaissement_livraison: ['Encaissé à la livraison'], reversement: ['Reversement'],
};
export const ETATS_ECRITURE = {
  en_attente: ['En attente', 'orange'], disponible: ['Disponible', 'green'], bloque: ['Bloqué (litige)', 'red'], annule: ['Annulé', 'default'],
};
export const USAGES_MOTIF = {
  refus_commande: ['Refus de sous-commande'], annulation: ['Annulation'], reclamation: ['Réclamation'], refus_devis: ['Refus de devis'],
  refus_contenu: ['Refus de contenu'], echec_livraison: ['Échec de livraison'],
};
export const DECISIONS_RECLAMATION = {
  remboursement_total: ['Remboursement total'], remboursement_partiel: ['Remboursement partiel'], echange: ['Échange'],
  reparation: ['Réparation'], rejet: ['Rejet motivé'],
};

/** Transitions du cycle de vie (CDC 6.1) — identiques à commandes/cycle.py. */
export const TRANSITIONS_SC = {
  attente_paiement: ['payee', 'annulee'], payee: ['acceptee', 'refusee', 'expiree', 'annulee'], acceptee: ['expediee', 'annulee'],
  expediee: ['en_livraison', 'disponible_retrait'], en_livraison: ['livree', 'echec_livraison'],
  echec_livraison: ['en_livraison', 'remboursee'], disponible_retrait: ['livree'], livree: ['cloturee', 'en_litige'],
  en_litige: ['cloturee', 'remboursee'],
};

export const optionsDe = options;
