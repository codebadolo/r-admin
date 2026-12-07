import { peutModifier, peutVoir } from './droits';

const agent = (...roles) => ({ is_staff: true, roles_operateur: roles });

test('un acheteur ne voit aucune rubrique', () => {
  expect(peutVoir({ is_staff: false, roles_operateur: [] }, 'tableauDeBord')).toBe(false);
});

test('le comptable voit les paiements mais pas les vendeurs en écriture', () => {
  const c = agent('comptable');
  expect(peutVoir(c, 'paiements')).toBe(true);
  expect(peutModifier(c, 'paiements')).toBe(true);
  expect(peutVoir(c, 'vendeurs')).toBe(true);
  expect(peutModifier(c, 'vendeurs')).toBe(false);
  expect(peutVoir(c, 'marketing')).toBe(false);
});

test('lecture seule voit tout sauf le journal, sans écriture', () => {
  const l = agent('lecture');
  expect(peutVoir(l, 'marketing')).toBe(true);
  expect(peutVoir(l, 'journalAudit')).toBe(false);
  expect(peutModifier(l, 'commandes')).toBe(false);
});

test("l'administrateur voit et modifie tout", () => {
  const a = agent('admin');
  expect(peutVoir(a, 'journalAudit')).toBe(true);
  expect(peutModifier(a, 'parametres')).toBe(true);
});

test('données personnelles : le service client traite la file, le marketing ne la voit pas', () => {
  expect(peutModifier(agent('service_client'), 'donneesPersonnelles')).toBe(true);
  expect(peutVoir(agent('marketing'), 'donneesPersonnelles')).toBe(false);
  expect(peutModifier(agent('lecture'), 'donneesPersonnelles')).toBe(false);
});
