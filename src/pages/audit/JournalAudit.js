import { Card, Typography } from 'antd';
import { LISTES } from '../../api/ressources';
import EntetePage from '../../components/EntetePage';
import ListeBackOffice from '../../components/ListeBackOffice';
import { dateHeure } from '../../utils/format';

const COLONNES = [
  { title: 'Date', dataIndex: 'date', key: 'date', render: dateHeure },
  { title: 'Auteur', dataIndex: 'auteur', key: 'auteur', render: (v) => v || 'Système' },
  { title: 'Action', dataIndex: 'action', key: 'action', render: (v) => <Typography.Text code>{v}</Typography.Text> },
  { title: 'Objet', key: 'objet', render: (_, l) => (l.objet_type ? `${l.objet_type} #${l.objet_id}` : '—'),
    exportValeur: (l) => `${l.objet_type} #${l.objet_id}` },
  { title: 'Motif', dataIndex: 'motif', key: 'motif', ellipsis: true },
  {
    title: 'Données', dataIndex: 'donnees', key: 'donnees', ellipsis: true,
    render: (v) => (v && Object.keys(v).length ? <Typography.Text type="secondary">{JSON.stringify(v)}</Typography.Text> : '—'),
  },
  { title: 'Adresse IP', dataIndex: 'ip', key: 'ip' },
];

/** ADM-USR-06 : journal d'audit (consultation seule, non modifiable). */
export default function JournalAudit() {
  return (
    <Card>
      <EntetePage titre="Journal d'audit" code="ADM-USR-06"
                  sousTitre="Actions sensibles : connexions, droits, décisions vendeurs, interventions commandes, paramètres…" />
      <ListeBackOffice identifiant="journal-audit" chemin={LISTES.journalAudit} colonnes={COLONNES}
                       rechercheIndice="Rechercher…" titreExport="journal-audit" />
    </Card>
  );
}
