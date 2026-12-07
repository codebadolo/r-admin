import { Alert, Card, Tabs, Tag } from 'antd';
import { api, CHEMINS } from '../../api/ressources';
import { useAuth } from '../../auth/AuthContext';
import { peutModifier } from '../../auth/droits';
import EntetePage from '../../components/EntetePage';
import TableEditable from '../../components/TableEditable';
import useAction from '../../hooks/useAction';
import useOptions, { libelleOption } from '../../hooks/useOptions';
import { dateHeure, fcfa } from '../../utils/format';
import Newsletter from './Newsletter';
import { optionsDe, TYPES_REMISE } from '../../utils/libelles';

const FINANCEURS = [{ value: 'operateur', label: 'RohStore' }, { value: 'vendeur', label: 'Vendeur' }, { value: 'partage', label: 'Partagé' }];
const remise = (l) => (l.type_remise === 'pourcentage' ? `${parseFloat(l.valeur)} %` : l.type_remise === 'montant' ? fcfa(Number(l.valeur)) : 'Livraison offerte');
const periode = (l) => `${dateHeure(l.debut)} → ${dateHeure(l.fin)}`;
const enCours = (l) => l.active && new Date(l.debut) <= new Date() && new Date(l.fin) >= new Date();

/** ADM-MKT : promotions (validation des promotions vendeurs), codes promo. newsletter. Bannières et pages de contenu : à venir. */
export default function Marketing() {
  const { utilisateur } = useAuth();
  const ecriture = peutModifier(utilisateur, 'marketing');
  const { executer } = useAction();
  const vendeurs = useOptions(CHEMINS.vendeurs, 'nom_commercial');
  const categories = useOptions(CHEMINS.categories, 'nom', 'id', {});
  const basculer = (chemin, l, champ, fin, succes) => ({
    libelle: l[champ] ? (champ === 'active' ? 'Désactiver' : 'Retirer la validation') : (champ === 'active' ? 'Activer' : 'Valider'),
    primaire: !l[champ],
    onClick: async () => { if (await executer(() => api.modifier(chemin, l.id, { [champ]: !l[champ] }), succes)) fin(); },
  });

  return (
    <Card>
      <EntetePage titre="Marketing et contenus" code="ADM-MKT" sousTitre="Opérations commerciales de la marketplace" />
      <Alert type="info" showIcon style={{ marginBottom: 12 }}
             message="Bannières, blocs de page d'accueil et pages de contenu ne sont pas encore modélisés côté backend." />
      <Tabs items={[
        { key: 'promotions', label: 'Promotions', children: (
          <TableEditable identifiant="promotions" chemin={CHEMINS.promotions} ecriture={ecriture} titre="promotion"
                         nouvelle={{ type_remise: 'pourcentage', financeur: 'operateur', active: true, validee_operateur: true }}
                         filtres={[{ nom: 'validee_operateur', libelle: 'Validation', options: [{ value: 'true', label: 'Validées' }, { value: 'false', label: 'À valider' }] },
                           { nom: 'vente_flash', libelle: 'Vente flash', options: [{ value: 'true', label: 'Oui' }, { value: 'false', label: 'Non' }] }]}
                         colonnes={[
                           { title: 'Promotion', dataIndex: 'nom', key: 'nom' },
                           { title: 'Vendeur', dataIndex: 'vendeur', key: 'vendeur', render: (v) => (v ? libelleOption(vendeurs, v) : 'Toute la marketplace') },
                           { title: 'Remise', key: 'remise', render: (_, l) => remise(l), exportValeur: remise },
                           { title: 'Période', key: 'periode', render: (_, l) => periode(l), exportValeur: periode },
                           { title: 'Financement', dataIndex: 'financeur', key: 'financeur', render: (f) => FINANCEURS.find((x) => x.value === f)?.label },
                           { title: 'État', key: 'etat', render: (_, l) => (
                             <>{l.vente_flash && <Tag color="magenta">Flash</Tag>}{!l.validee_operateur && <Tag color="orange">À valider</Tag>}
                               {enCours(l) ? <Tag color="green">En cours</Tag> : <Tag>{l.active ? 'Programmée / terminée' : 'Inactive'}</Tag>}</>) },
                         ]}
                         actionsLigne={(l, fin) => [basculer(CHEMINS.promotions, l, 'validee_operateur', fin, 'Validation mise à jour.'),
                           basculer(CHEMINS.promotions, l, 'active', fin, 'Promotion mise à jour.')]}
                         champs={[
                           { nom: 'nom', libelle: 'Nom', requis: true }, { nom: 'vendeur', libelle: 'Vendeur (vide = RohStore)', type: 'select', options: vendeurs },
                           { nom: 'type_remise', libelle: 'Type de remise', type: 'select', requis: true, options: optionsDe(TYPES_REMISE) },
                           { nom: 'valeur', libelle: 'Valeur', type: 'nombre', requis: true, min: 0 },
                           { nom: 'categories', libelle: 'Catégories ciblées', type: 'multiple', options: categories },
                           { nom: 'debut', libelle: 'Début', type: 'dateheure', requis: true }, { nom: 'fin', libelle: 'Fin', type: 'dateheure', requis: true },
                           { nom: 'financeur', libelle: 'Financée par', type: 'select', options: FINANCEURS },
                           { nom: 'part_operateur_pct', libelle: 'Part RohStore (si partagé)', type: 'pourcentage' },
                           { nom: 'vente_flash', libelle: 'Vente flash', type: 'booleen' }, { nom: 'stock_promo', libelle: 'Stock promotionnel', type: 'nombre' },
                           { nom: 'active', libelle: 'Active', type: 'booleen' }, { nom: 'validee_operateur', libelle: 'Validée par RohStore', type: 'booleen' },
                         ]} />) },
        { key: 'codes', label: 'Codes promo', children: (
          <TableEditable identifiant="codes-promo" chemin={CHEMINS.codesPromo} ecriture={ecriture} titre="code promo"
                         nouvelle={{ type_remise: 'pourcentage', financeur: 'operateur', active: true, utilisations_par_client: 1 }}
                         colonnes={[
                           { title: 'Code', dataIndex: 'code', key: 'code', render: (c) => <Tag color="blue">{c}</Tag> },
                           { title: 'Remise', key: 'remise', render: (_, l) => remise(l), exportValeur: remise },
                           { title: 'Minimum', dataIndex: 'montant_minimum', key: 'min', render: fcfa },
                           { title: 'Utilisations max', dataIndex: 'utilisations_max', key: 'max', render: (v) => v || 'Illimité' },
                           { title: 'Période', key: 'periode', render: (_, l) => periode(l), exportValeur: periode },
                           { title: 'Conditions', key: 'c', render: (_, l) => <>{l.premier_achat && <Tag>1er achat</Tag>}{l.cumulable && <Tag>Cumulable</Tag>}</> },
                           { title: 'État', key: 'etat', render: (_, l) => (enCours(l) ? <Tag color="green">Utilisable</Tag> : <Tag>{l.active ? 'Hors période' : 'Inactif'}</Tag>) },
                         ]}
                         actionsLigne={(l, fin) => [basculer(CHEMINS.codesPromo, l, 'active', fin, 'Code mis à jour.')]}
                         champs={[
                           { nom: 'code', libelle: 'Code', requis: true }, { nom: 'type_remise', libelle: 'Type de remise', type: 'select', requis: true, options: optionsDe(TYPES_REMISE) },
                           { nom: 'valeur', libelle: 'Valeur', type: 'nombre', requis: true, min: 0 }, { nom: 'montant_minimum', libelle: 'Montant minimum', type: 'fcfa' },
                           { nom: 'utilisations_max', libelle: 'Utilisations maximum', type: 'nombre' }, { nom: 'utilisations_par_client', libelle: 'Par client', type: 'nombre' },
                           { nom: 'debut', libelle: 'Début', type: 'dateheure', requis: true }, { nom: 'fin', libelle: 'Fin', type: 'dateheure', requis: true },
                           { nom: 'premier_achat', libelle: 'Réservé au premier achat', type: 'booleen' }, { nom: 'cumulable', libelle: 'Cumulable avec les promotions', type: 'booleen' },
                           { nom: 'financeur', libelle: 'Financé par', type: 'select', options: FINANCEURS }, { nom: 'active', libelle: 'Actif', type: 'booleen' },
                         ]} />) },
        { key: 'newsletter', label: 'Newsletter', children: <Newsletter ecriture={ecriture} /> },
      ]} />
    </Card>
  );
}
