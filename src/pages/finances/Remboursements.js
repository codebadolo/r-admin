import { Card } from 'antd';
import { CHEMINS } from '../../api/ressources';
import EntetePage from '../../components/EntetePage';
import ListeBackOffice from '../../components/ListeBackOffice';
import TagStatut, { libelle } from '../../components/TagStatut';
import { dateHeure, fcfa } from '../../utils/format';
import { MOYENS_REMBOURSEMENT, optionsDe, STATUTS_REMBOURSEMENT } from '../../utils/libelles';

/** ADM-FIN-05 : remboursements (automatiques et décidés par l'opérateur). */
export default function Remboursements() {
  const colonnes = [
    { title: 'Commande', dataIndex: 'commande', key: 'commande' },
    { title: 'Montant', dataIndex: 'montant', key: 'montant', align: 'right', render: fcfa },
    { title: 'Moyen', dataIndex: 'moyen', key: 'moyen', render: (m) => libelle(MOYENS_REMBOURSEMENT, m) },
    { title: 'Motif', dataIndex: 'motif', key: 'motif' },
    { title: 'Origine', dataIndex: 'automatique', key: 'automatique', render: (a) => (a ? 'Automatique' : 'Opérateur') },
    { title: 'Statut', dataIndex: 'statut', key: 'statut', render: (s) => <TagStatut valeur={s} dictionnaire={STATUTS_REMBOURSEMENT} />, exportValeur: (l) => libelle(STATUTS_REMBOURSEMENT, l.statut) },
    { title: 'Référence', dataIndex: 'reference', key: 'reference' },
    { title: 'Demandé le', dataIndex: 'cree_le', key: 'cree_le', render: dateHeure },
    { title: 'Exécuté le', dataIndex: 'execute_le', key: 'execute_le', render: dateHeure },
  ];
  return (
    <Card>
      <EntetePage titre="Remboursements" code="ADM-FIN-05" />
      <ListeBackOffice identifiant="remboursements" chemin={CHEMINS.remboursements} colonnes={colonnes} rechercheIndice="N° de commande"
                       filtres={[{ nom: 'statut', libelle: 'Statut', options: optionsDe(STATUTS_REMBOURSEMENT) },
                         { nom: 'moyen', libelle: 'Moyen', options: optionsDe(MOYENS_REMBOURSEMENT) },
                         { nom: 'automatique', libelle: 'Origine', options: [{ value: 'true', label: 'Automatique' }, { value: 'false', label: 'Opérateur' }] }]} />
    </Card>
  );
}
