/**
 * Test de fumée : rend chaque écran du back-office contre l'API réelle (données de démo) et échoue sur toute
 * erreur d'exécution React. Ignoré si RS_JETON n'est pas défini.
 *   RS_JETON=<jeton admin> REACT_APP_API_URL=http://127.0.0.1:8004/api npx react-scripts test ecrans.fumee
 */
import { act, render } from '@testing-library/react';

const JETON = process.env.RS_JETON;
const CHEMINS = [
  '/', '/vendeurs', '/vendeurs?id=2', '/catalogue/produits', '/catalogue/produits?id=1', '/catalogue/produits?id=19', '/catalogue/categories', '/catalogue/marques',
  '/catalogue/types-produits', '/catalogue/recherche', '/moderation/fiches', '/moderation/offres', '/moderation/avis', '/commandes',
  '/commandes?file=acceptation_proche', '/logistique', '/reclamations', '/reclamations?statut=mediation', '/service-client/tickets',
  '/paiements', '/paiements?file=a_rapprocher', '/finances/remboursements', '/finances/reversements', '/finances/commissions',
  '/factures', '/marketing', '/devis', '/utilisateurs/acheteurs', '/utilisateurs/entreprises', '/utilisateurs/personnel',
  '/utilisateurs/roles', '/journal-audit', '/rapports', '/rapports?rapport=vendeurs', '/rapports?rapport=paiements', '/parametres',
];

const attendre = (ms) => new Promise((r) => setTimeout(r, ms));

beforeAll(() => {
  // Requêtes HTTP réelles via Node (le XHR de jsdom appliquerait le CORS avec une origine non autorisée)
  require('axios').defaults.adapter = 'http';
  window.matchMedia = window.matchMedia || ((q) => ({
    matches: false, media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent() {},
  }));
  global.ResizeObserver = global.ResizeObserver || class { observe() {} unobserve() {} disconnect() {} };
  window.scrollTo = () => {};
  window.getComputedStyle = ((orig) => (el, pseudo) => orig(el, pseudo ? undefined : pseudo))(window.getComputedStyle);
});

(JETON ? describe : describe.skip)('écrans du back-office', () => {
  jest.setTimeout(120000);
  test.each(CHEMINS)('%s se rend sans erreur', async (chemin) => {
    localStorage.setItem('rohstore_jeton', JETON);
    window.history.pushState({}, '', chemin);
    const erreurs = [];
    const espion = jest.spyOn(console, 'error').mockImplementation((...a) => {
      const texte = a.map((x) => (x instanceof Error ? `${x.message}\n${x.stack}` : String(x))).join(' ');
      if (/act\(|width\(0\) and height\(0\)|findDOMNode|Warning: \[antd|not wrapped in act|`key` prop|Function components cannot be given refs/.test(texte)) return;
      erreurs.push(texte.slice(0, 600));
    });
    const App = require('./App').default;
    let vue;
    await act(async () => { vue = render(<App />); });
    await act(async () => { await attendre(2500); });
    const texte = document.body.textContent;
    espion.mockRestore();
    vue.unmount();
    expect(erreurs).toEqual([]);
    expect(texte).not.toMatch(/Page introuvable|Accès non autorisé/);
    expect(texte.length).toBeGreaterThan(100);
  });
});
