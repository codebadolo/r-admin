import { App as AntApp, ConfigProvider, Result } from 'antd';
import frFR from 'antd/locale/fr_FR';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './auth/AuthContext';
import { RUBRIQUES } from './auth/droits';
import RouteProtegee from './auth/RouteProtegee';
import LayoutPrincipal from './layout/LayoutPrincipal';
import { feuilles } from './layout/menu';
import JournalAudit from './pages/audit/JournalAudit';
import Categories from './pages/catalogue/Categories';
import ListeProduits from './pages/catalogue/ListeProduits';
import Marques from './pages/catalogue/Marques';
import Recherche from './pages/catalogue/Recherche';
import TypesProduits from './pages/catalogue/TypesProduits';
import ListeCommandes from './pages/commandes/ListeCommandes';
import Connexion from './pages/Connexion';
import Devis from './pages/devis/Devis';
import EnConstruction from './pages/EnConstruction';
import Commissions from './pages/finances/Commissions';
import Factures from './pages/finances/Factures';
import Remboursements from './pages/finances/Remboursements';
import Reversements from './pages/finances/Reversements';
import Logistique from './pages/logistique/Logistique';
import Marketing from './pages/marketing/Marketing';
import ModerationAvis from './pages/moderation/ModerationAvis';
import ModerationQuestionsMessages from './pages/moderation/ModerationQuestionsMessages';
import ModerationFiches from './pages/moderation/ModerationFiches';
import ModerationOffres from './pages/moderation/ModerationOffres';
import ListePaiements from './pages/paiements/ListePaiements';
import Parametres from './pages/parametres/Parametres';
import Rapports from './pages/rapports/Rapports';
import ListeReclamations from './pages/reclamations/ListeReclamations';
import Tickets from './pages/service-client/Tickets';
import TableauDeBord from './pages/tableau-de-bord/TableauDeBord';
import { Acheteurs, Entreprises, Personnel } from './pages/utilisateurs/Comptes';
import DonneesPersonnelles from './pages/utilisateurs/DonneesPersonnelles';
import Roles from './pages/utilisateurs/Roles';
import ListeVendeurs from './pages/vendeurs/ListeVendeurs';

const THEME = { token: { colorPrimary: '#1677ff', borderRadius: 6 } };

/** Écrans : chemin → [composant, rubrique de la matrice des droits]. */
const ECRANS = {
  '/': [TableauDeBord, 'tableauDeBord'],
  '/vendeurs': [ListeVendeurs, 'vendeurs'],
  '/catalogue/produits': [ListeProduits, 'catalogue'],
  '/catalogue/categories': [Categories, 'catalogue'],
  '/catalogue/marques': [Marques, 'catalogue'],
  '/catalogue/types-produits': [TypesProduits, 'catalogue'],
  '/catalogue/recherche': [Recherche, 'catalogue'],
  '/moderation/fiches': [ModerationFiches, 'moderation'],
  '/moderation/offres': [ModerationOffres, 'moderation'],
  '/moderation/avis': [ModerationAvis, 'moderation'],
  '/moderation/questions': [ModerationQuestionsMessages, 'moderation'],
  '/commandes': [ListeCommandes, 'commandes'],
  '/logistique': [Logistique, 'logistique'],
  '/reclamations': [ListeReclamations, 'serviceClient'],
  '/service-client/tickets': [Tickets, 'serviceClient'],
  '/paiements': [ListePaiements, 'paiements'],
  '/finances/remboursements': [Remboursements, 'paiements'],
  '/finances/reversements': [Reversements, 'reversements'],
  '/finances/commissions': [Commissions, 'reversements'],
  '/factures': [Factures, 'factures'],
  '/marketing': [Marketing, 'marketing'],
  '/devis': [Devis, 'devis'],
  '/utilisateurs/acheteurs': [Acheteurs, 'utilisateurs'],
  '/utilisateurs/entreprises': [Entreprises, 'utilisateurs'],
  '/utilisateurs/personnel': [Personnel, 'utilisateurs'],
  '/utilisateurs/roles': [Roles, 'utilisateurs'],
  '/utilisateurs/donnees-personnelles': [DonneesPersonnelles, 'donneesPersonnelles'],
  '/journal-audit': [JournalAudit, 'journalAudit'],
  '/rapports': [Rapports, 'rapports'],
  '/parametres': [Parametres, 'parametres'],
};

// Toute entrée de menu sans écran affiche « en construction » (garde-fou si le menu évolue).
const A_VENIR = feuilles()
  .map((f) => ({ ...f, chemin: f.cle.split('?')[0] }))
  .filter((f, i, toutes) => !ECRANS[f.chemin] && toutes.findIndex((g) => g.chemin === f.chemin) === i);

const protege = (rubrique, element) => <RouteProtegee rubrique={rubrique}>{element}</RouteProtegee>;

export default function App() {
  return (
    <ConfigProvider locale={frFR} theme={THEME}>
      <AntApp>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/connexion" element={<Connexion />} />
              <Route element={<RouteProtegee><LayoutPrincipal /></RouteProtegee>}>
                {Object.entries(ECRANS).map(([chemin, [Composant, rubrique]]) => (
                  <Route key={chemin} path={chemin} element={protege(rubrique, <Composant />)} />
                ))}
                {A_VENIR.map((f) => (
                  <Route key={f.chemin} path={f.chemin}
                         element={protege(f.rubrique, <EnConstruction titre={f.libelle} code={RUBRIQUES[f.rubrique]?.code} />)} />
                ))}
                <Route path="*" element={<Result status="404" title="Page introuvable" />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </AntApp>
    </ConfigProvider>
  );
}
