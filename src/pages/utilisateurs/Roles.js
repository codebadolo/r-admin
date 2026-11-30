import { CheckOutlined, EyeOutlined } from '@ant-design/icons';
import { Alert, Card, Table, Tooltip } from 'antd';
import EntetePage from '../../components/EntetePage';
import { ROLES, RUBRIQUES } from '../../auth/droits';

const NOMS_RUBRIQUES = {
  tableauDeBord: 'Tableau de bord', vendeurs: 'Vendeurs', catalogue: 'Catalogue', moderation: 'Modération', commandes: 'Commandes',
  logistique: 'Logistique', serviceClient: 'Service client', paiements: 'Paiements', reversements: 'Reversements et commissions',
  factures: 'Factures', marketing: 'Marketing', devis: 'Devis', utilisateurs: 'Utilisateurs', rapports: 'Rapports',
  parametres: 'Paramètres', journalAudit: "Journal d'audit",
};

function cellule(rubrique, role) {
  const r = RUBRIQUES[rubrique];
  if (role === 'admin') return <Tooltip title="Lecture et écriture"><CheckOutlined style={{ color: '#389e0d' }} /></Tooltip>;
  if (role === 'lecture') return rubrique === 'journalAudit' ? '—' : <Tooltip title="Lecture"><EyeOutlined style={{ color: '#1677ff' }} /></Tooltip>;
  if (r.ecriture.includes(role)) return <Tooltip title="Lecture et écriture"><CheckOutlined style={{ color: '#389e0d' }} /></Tooltip>;
  if (r.lecture.includes(role)) return <Tooltip title="Lecture"><EyeOutlined style={{ color: '#1677ff' }} /></Tooltip>;
  return '—';
}

/** ADM-USR-04 + annexe A : matrice des droits par rôle. */
export default function Roles() {
  const colonnes = [
    { title: 'Rubrique', dataIndex: 'nom', fixed: 'left', width: 200 },
    ...Object.entries(ROLES).map(([role, libelle]) => ({ title: libelle, key: role, align: 'center', render: (_, l) => cellule(l.cle, role) })),
  ];
  const lignes = Object.keys(RUBRIQUES).map((cle) => ({ cle, nom: `${NOMS_RUBRIQUES[cle]} (${RUBRIQUES[cle].code})` }));
  return (
    <Card>
      <EntetePage titre="Rôles et permissions" code="ADM-USR-04" sousTitre="Rôles prédéfinis du cahier des charges (annexe A)" />
      <Alert type="info" showIcon style={{ marginBottom: 12 }}
             message="Les droits sont appliqués par le backend (RoleOperateur). La création de rôles personnalisés par case à cocher est à développer." />
      <Table rowKey="cle" columns={colonnes} dataSource={lignes} pagination={false} scroll={{ x: 'max-content' }} size="middle" />
    </Card>
  );
}
