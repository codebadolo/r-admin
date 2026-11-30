import { Card, Tabs, Tag } from 'antd';
import { CHEMINS } from '../../api/ressources';
import { useAuth } from '../../auth/AuthContext';
import { peutModifier } from '../../auth/droits';
import EntetePage from '../../components/EntetePage';
import TableEditable from '../../components/TableEditable';
import useOptions, { libelleOption } from '../../hooks/useOptions';
import { fcfa } from '../../utils/format';

const actif = (v) => (v ? <Tag color="green">Actif</Tag> : <Tag>Inactif</Tag>);
const TYPES_MODE = [
  { value: 'standard', label: 'Livraison standard' }, { value: 'express', label: 'Livraison express' },
  { value: 'retrait', label: 'Retrait chez le vendeur' }, { value: 'point_relais', label: 'Point relais' }, { value: 'rohstore', label: 'Livraison RohStore' },
];

/** ADM-LOG-01..08 : zones desservies, grilles de livraison par défaut, transporteurs, points relais. */
export default function Logistique() {
  const { utilisateur } = useAuth();
  const ecriture = peutModifier(utilisateur, 'logistique');
  const villes = useOptions(CHEMINS.villes, 'nom', 'id', {});

  return (
    <Card>
      <EntetePage titre="Logistique et livraison" code="ADM-LOG" sousTitre="Paramétrage commun proposé aux vendeurs et villes desservies" />
      <Tabs items={[
        { key: 'modes', label: 'Modes de livraison par défaut', children: (
          <TableEditable identifiant="modes-defaut" chemin={CHEMINS.modesLivraison} ecriture={ecriture} titre="mode de livraison"
                         nouvelle={{ type: 'standard', type_tarif: 'fixe', actif: true, delai_jours: 2 }}
                         colonnes={[
                           { title: 'Mode', dataIndex: 'nom', key: 'nom' },
                           { title: 'Type', dataIndex: 'type', key: 'type', render: (t) => TYPES_MODE.find((x) => x.value === t)?.label || t },
                           { title: 'Tarif', key: 'tarif', render: (_, m) => (m.tranches?.length ? m.tranches.map((t) => `${fcfa(t.prix)} (${fcfa(t.borne_min)} → ${t.borne_max ? fcfa(t.borne_max) : '∞'})`).join(' · ') : fcfa(m.tarif_fixe)) },
                           { title: 'Gratuit dès', dataIndex: 'gratuit_a_partir_de', key: 'g', render: fcfa },
                           { title: 'Délai', dataIndex: 'delai_jours', key: 'd', render: (d) => `${d} j` },
                           { title: 'Villes', dataIndex: 'villes', key: 'v', render: (v) => (v?.length ? v.map((id) => libelleOption(villes, id)).join(', ') : 'Toutes') },
                           { title: 'Statut', dataIndex: 'actif', key: 'actif', render: actif },
                         ]}
                         champs={[
                           { nom: 'nom', libelle: 'Nom affiché', requis: true }, { nom: 'type', libelle: 'Type', type: 'select', requis: true, options: TYPES_MODE },
                           { nom: 'tarif_fixe', libelle: 'Tarif fixe TTC', type: 'fcfa' }, { nom: 'gratuit_a_partir_de', libelle: 'Gratuit à partir de', type: 'fcfa' },
                           { nom: 'delai_jours', libelle: 'Délai (jours ouvrés)', type: 'nombre', min: 0 },
                           { nom: 'villes', libelle: 'Villes desservies (vide = toutes)', type: 'multiple', options: villes },
                           { nom: 'actif', libelle: 'Actif', type: 'booleen' },
                         ]} />) },
        { key: 'villes', label: 'Villes desservies', children: (
          <TableEditable identifiant="villes" chemin={CHEMINS.villes} ecriture={ecriture} titre="ville" nouvelle={{ active: true, pays: 1 }}
                         colonnes={[{ title: 'Ville', dataIndex: 'nom', key: 'nom' }, { title: 'Ordre', dataIndex: 'ordre', key: 'ordre' },
                           { title: 'Statut', dataIndex: 'active', key: 'active', render: actif }]}
                         champs={[{ nom: 'nom', libelle: 'Nom', requis: true }, { nom: 'ordre', libelle: 'Ordre', type: 'nombre' },
                           { nom: 'active', libelle: 'Desservie', type: 'booleen' }]} />) },
        { key: 'quartiers', label: 'Quartiers', children: (
          <TableEditable identifiant="quartiers" chemin={CHEMINS.quartiers} ecriture={ecriture} titre="quartier" suppression
                         filtres={[{ nom: 'ville', libelle: 'Ville', options: villes }]}
                         colonnes={[{ title: 'Quartier', dataIndex: 'nom', key: 'nom' }, { title: 'Ville', dataIndex: 'ville', key: 'ville', render: (v) => libelleOption(villes, v) }]}
                         champs={[{ nom: 'nom', libelle: 'Nom', requis: true }, { nom: 'ville', libelle: 'Ville', type: 'select', requis: true, options: villes }]} />) },
        { key: 'transporteurs', label: 'Transporteurs', children: (
          <TableEditable identifiant="transporteurs" chemin={CHEMINS.transporteurs} ecriture={ecriture} titre="transporteur" nouvelle={{ actif: true }}
                         colonnes={[{ title: 'Transporteur', dataIndex: 'nom', key: 'nom' }, { title: 'Téléphone', dataIndex: 'telephone', key: 't' },
                           { title: 'E-mail', dataIndex: 'email', key: 'e' }, { title: 'Suivi', dataIndex: 'url_suivi', key: 'u' },
                           { title: 'Statut', dataIndex: 'actif', key: 'actif', render: actif }]}
                         champs={[{ nom: 'nom', libelle: 'Nom', requis: true }, { nom: 'telephone', libelle: 'Téléphone' }, { nom: 'email', libelle: 'E-mail', type: 'email' },
                           { nom: 'url_suivi', libelle: 'URL de suivi', aide: 'Avec {numero} à remplacer' }, { nom: 'actif', libelle: 'Actif', type: 'booleen' }]} />) },
        { key: 'relais', label: 'Points relais', children: (
          <TableEditable identifiant="points-relais" chemin={CHEMINS.pointsRelais} ecriture={ecriture} titre="point relais" nouvelle={{ actif: true }}
                         filtres={[{ nom: 'ville', libelle: 'Ville', options: villes }]}
                         colonnes={[{ title: 'Point relais', dataIndex: 'nom', key: 'nom' }, { title: 'Ville', dataIndex: 'ville', key: 'v', render: (v) => libelleOption(villes, v) },
                           { title: 'Adresse', dataIndex: 'adresse', key: 'a' }, { title: 'Horaires', dataIndex: 'horaires', key: 'h' },
                           { title: 'Statut', dataIndex: 'actif', key: 'actif', render: actif }]}
                         champs={[{ nom: 'nom', libelle: 'Nom', requis: true }, { nom: 'ville', libelle: 'Ville', type: 'select', requis: true, options: villes },
                           { nom: 'adresse', libelle: 'Adresse' }, { nom: 'repere', libelle: 'Repère' }, { nom: 'horaires', libelle: 'Horaires' },
                           { nom: 'telephone', libelle: 'Téléphone' }, { nom: 'capacite', libelle: 'Capacité (colis)', type: 'nombre' },
                           { nom: 'actif', libelle: 'Actif', type: 'booleen' }]} />) },
      ]} />
    </Card>
  );
}
