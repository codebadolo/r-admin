import {
  BarChartOutlined, CarOutlined, CustomerServiceOutlined, DashboardOutlined, DollarOutlined,
  NotificationOutlined, SafetyCertificateOutlined, SettingOutlined, ShopOutlined,
  ShoppingCartOutlined, SolutionOutlined, TagsOutlined, TeamOutlined,
} from '@ant-design/icons';
import { peutVoir } from '../auth/droits';

/**
 * Navigation du back-office, dans l'ordre du CDC §5.
 */
export const NAVIGATION = [
  { cle: '/', libelle: 'Tableau de bord', icone: DashboardOutlined, rubrique: 'tableauDeBord' },
  {
    cle: 'vendeurs', libelle: 'Vendeurs', icone: ShopOutlined, rubrique: 'vendeurs', enfants: [
      { cle: '/vendeurs', libelle: 'Tous les vendeurs' },
      { cle: '/vendeurs?file=candidatures', libelle: 'Candidatures à examiner' },
    ],
  },
  {
    cle: 'catalogue', libelle: 'Catalogue', icone: TagsOutlined, rubrique: 'catalogue', enfants: [
      { cle: '/catalogue/produits', libelle: 'Fiches produits' },
      { cle: '/catalogue/categories', libelle: 'Catégories' },
      { cle: '/catalogue/marques', libelle: 'Marques' },
      { cle: '/catalogue/types-produits', libelle: 'Types et caractéristiques' },
      { cle: '/catalogue/recherche', libelle: 'Synonymes et recherche' },
    ],
  },
  {
    cle: 'moderation', libelle: 'Modération', icone: SafetyCertificateOutlined, rubrique: 'moderation', enfants: [
      { cle: '/moderation/fiches', libelle: 'Fiches à modérer' },
      { cle: '/moderation/offres', libelle: 'Offres à modérer' },
      { cle: '/moderation/avis', libelle: 'Avis' },
      { cle: '/moderation/questions', libelle: 'Questions et messages' },
    ],
  },
  { cle: '/commandes', libelle: 'Commandes', icone: ShoppingCartOutlined, rubrique: 'commandes' },
  { cle: '/logistique', libelle: 'Logistique', icone: CarOutlined, rubrique: 'logistique' },
  {
    cle: 'service-client', libelle: 'Service client', icone: CustomerServiceOutlined, rubrique: 'serviceClient', enfants: [
      { cle: '/reclamations', libelle: 'Réclamations et litiges' },
      { cle: '/reclamations?statut=mediation', libelle: 'Médiations en cours' },
      { cle: '/service-client/tickets', libelle: 'Tickets' },
    ],
  },
  {
    cle: 'finances', libelle: 'Finances', icone: DollarOutlined, rubrique: 'paiements', enfants: [
      { cle: '/paiements', libelle: 'Paiements' },
      { cle: '/paiements?file=a_rapprocher', libelle: 'Paiements à rapprocher' },
      { cle: '/finances/remboursements', libelle: 'Remboursements' },
      { cle: '/finances/reversements', libelle: 'Reversements', rubrique: 'reversements' },
      { cle: '/finances/commissions', libelle: 'Commissions', rubrique: 'reversements' },
      { cle: '/factures', libelle: 'Factures', rubrique: 'factures' },
    ],
  },
  { cle: '/marketing', libelle: 'Marketing et contenus', icone: NotificationOutlined, rubrique: 'marketing' },
  { cle: '/devis', libelle: 'Devis (équipe commerciale)', icone: SolutionOutlined, rubrique: 'devis' },
  {
    cle: 'utilisateurs', libelle: 'Utilisateurs et droits', icone: TeamOutlined, rubrique: 'utilisateurs', enfants: [
      { cle: '/utilisateurs/acheteurs', libelle: 'Comptes acheteurs' },
      { cle: '/utilisateurs/entreprises', libelle: 'Comptes entreprise' },
      { cle: '/utilisateurs/personnel', libelle: 'Personnel RohStore' },
      { cle: '/utilisateurs/roles', libelle: 'Rôles et permissions' },
      { cle: '/utilisateurs/donnees-personnelles', libelle: 'Données personnelles', rubrique: 'donneesPersonnelles' },
      { cle: '/journal-audit', libelle: "Journal d'audit", rubrique: 'journalAudit' },
    ],
  },
  { cle: '/rapports', libelle: 'Rapports', icone: BarChartOutlined, rubrique: 'rapports' },
  { cle: '/parametres', libelle: 'Paramètres', icone: SettingOutlined, rubrique: 'parametres' },
];

/** Entrées autorisées pour l'utilisateur, au format `items` du Menu antd. */
export function itemsMenu(utilisateur) {
  const visible = (e, parent) => peutVoir(utilisateur, e.rubrique || parent?.rubrique);
  return NAVIGATION.filter((e) => visible(e)).map((e) => {
    const Icone = e.icone;
    const base = { key: e.cle, label: e.libelle, icon: Icone ? <Icone /> : undefined };
    if (!e.enfants) return base;
    const enfants = e.enfants.filter((enf) => visible(enf, e)).map((enf) => ({ key: enf.cle, label: enf.libelle }));
    return enfants.length ? { ...base, children: enfants } : null;
  }).filter(Boolean);
}

/** Toutes les feuilles (pour générer les routes « en construction »). */
export function feuilles() {
  return NAVIGATION.flatMap((e) =>
    e.enfants ? e.enfants.map((enf) => ({ ...enf, rubrique: enf.rubrique || e.rubrique, parent: e.libelle })) : [e]
  );
}
