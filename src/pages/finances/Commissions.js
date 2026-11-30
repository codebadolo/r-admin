import { Alert, Card, Tabs } from 'antd';
import { CHEMINS } from '../../api/ressources';
import { useAuth } from '../../auth/AuthContext';
import { peutModifier } from '../../auth/droits';
import EntetePage from '../../components/EntetePage';
import TableEditable from '../../components/TableEditable';
import useOptions, { libelleOption } from '../../hooks/useOptions';
import { date } from '../../utils/format';

/** ADM-FIN-06 : taux de commission par catégorie (avec date d'effet) et dérogations par vendeur. */
export default function Commissions() {
  const { utilisateur } = useAuth();
  const ecriture = peutModifier(utilisateur, 'reversements');
  const categories = useOptions(CHEMINS.categories, 'nom', 'id', {});
  const vendeurs = useOptions(CHEMINS.vendeurs, 'nom_commercial');
  const optionsCategories = [{ value: null, label: 'Toutes catégories (taux général)' }, ...categories];

  return (
    <Card>
      <EntetePage titre="Commissions" code="ADM-FIN-06" />
      <Alert type="info" showIcon style={{ marginBottom: 12 }}
             message="Un nouveau taux ne s'applique qu'aux ventes postérieures à sa date d'effet (qui ne peut pas être passée). Les taux d'une vente sont figés au paiement." />
      <Tabs items={[
        { key: 'taux', label: 'Taux par catégorie', children: (
          <TableEditable identifiant="taux-commission" chemin={CHEMINS.tauxCommission} ecriture={ecriture} titre="taux"
                         colonnes={[
                           { title: 'Catégorie', dataIndex: 'categorie', key: 'categorie', render: (c) => (c ? libelleOption(categories, c) : 'Taux général') },
                           { title: 'Taux', dataIndex: 'taux', key: 'taux', render: (t) => `${t} %` },
                           { title: "Date d'effet", dataIndex: 'date_effet', key: 'date_effet', render: date },
                         ]}
                         champs={[{ nom: 'categorie', libelle: 'Catégorie', type: 'select', options: optionsCategories },
                           { nom: 'taux', libelle: 'Taux', type: 'pourcentage', requis: true }, { nom: 'date_effet', libelle: "Date d'effet", type: 'date', requis: true }]} />) },
        { key: 'derogations', label: 'Dérogations vendeur', children: (
          <TableEditable identifiant="derogations" chemin={CHEMINS.derogations} ecriture={ecriture} titre="dérogation" suppression
                         filtres={[{ nom: 'vendeur', libelle: 'Vendeur', options: vendeurs }]}
                         colonnes={[
                           { title: 'Vendeur', dataIndex: 'vendeur', key: 'vendeur', render: (v) => libelleOption(vendeurs, v) },
                           { title: 'Catégorie', dataIndex: 'categorie', key: 'categorie', render: (c) => (c ? libelleOption(categories, c) : 'Toutes') },
                           { title: 'Taux', dataIndex: 'taux', key: 'taux', render: (t) => `${t} %` },
                           { title: 'Du', dataIndex: 'debut', key: 'debut', render: date }, { title: 'Au', dataIndex: 'fin', key: 'fin', render: date },
                         ]}
                         champs={[{ nom: 'vendeur', libelle: 'Vendeur', type: 'select', requis: true, options: vendeurs },
                           { nom: 'categorie', libelle: 'Catégorie', type: 'select', options: optionsCategories },
                           { nom: 'taux', libelle: 'Taux dérogatoire', type: 'pourcentage', requis: true },
                           { nom: 'debut', libelle: 'Début', type: 'date', requis: true }, { nom: 'fin', libelle: 'Fin', type: 'date' }]} />) },
      ]} />
    </Card>
  );
}
