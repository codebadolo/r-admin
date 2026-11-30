import { CalculatorOutlined } from '@ant-design/icons';
import { Alert, Button, Card, Popconfirm, Space, Table } from 'antd';
import { useState } from 'react';
import { api, CHEMINS } from '../../api/ressources';
import { useAuth } from '../../auth/AuthContext';
import { peutModifier } from '../../auth/droits';
import EntetePage from '../../components/EntetePage';
import ListeBackOffice from '../../components/ListeBackOffice';
import TagStatut, { libelle } from '../../components/TagStatut';
import useAction from '../../hooks/useAction';
import { date, dateHeure, fcfa } from '../../utils/format';
import { STATUTS_CYCLE, STATUTS_REVERSEMENT } from '../../utils/libelles';

/** ADM-FIN-08/09 : calcul, revue, validation (double au-delà du seuil) et exécution unique des reversements. */
export default function Reversements() {
  const { utilisateur } = useAuth();
  const ecriture = peutModifier(utilisateur, 'reversements');
  const { executer } = useAction();
  const [version, setVersion] = useState(0);
  const fin = () => setVersion((x) => x + 1);
  const agir = async (id, nom, succes) => { if (await executer(() => api.action(CHEMINS.cycles, id, nom), succes)) fin(); };

  const colonnes = [
    { title: 'Cycle du', dataIndex: 'date', key: 'date', render: date },
    { title: 'Statut', dataIndex: 'statut', key: 'statut', render: (s) => <TagStatut valeur={s} dictionnaire={STATUTS_CYCLE} />, exportValeur: (l) => libelle(STATUTS_CYCLE, l.statut) },
    { title: 'Vendeurs', key: 'n', align: 'right', render: (_, c) => c.reversements?.length || 0, exportValeur: (c) => c.reversements?.length },
    { title: 'Total', dataIndex: 'total', key: 'total', align: 'right', render: fcfa },
    { title: 'Validé', key: 'v', render: (_, c) => (c.valide_par ? (c.second_validateur ? 'Double validation' : 'Oui') : '—') },
    { title: 'Exécuté le', dataIndex: 'execute_le', key: 'execute_le', render: dateHeure },
    ecriture && { title: '', key: 'a', render: (_, c) => (
      <Space onClick={(e) => e.stopPropagation()}>
        {c.statut === 'calcule' && <Button size="small" onClick={() => agir(null, 'calculer', 'Cycle recalculé.')}>Recalculer</Button>}
        {c.statut === 'calcule' && <Button size="small" type="primary" onClick={() => agir(c.id, 'valider', 'Validation enregistrée.')}>Valider</Button>}
        {c.statut === 'valide' && (
          <Popconfirm title={`Exécuter ${c.reversements?.length} reversement(s) pour ${fcfa(c.total)} ?`} okText="Exécuter" cancelText="Annuler"
                      onConfirm={() => agir(c.id, 'executer', 'Reversements exécutés.')}>
            <Button size="small" type="primary" danger>Exécuter</Button>
          </Popconfirm>
        )}
      </Space>) },
  ].filter(Boolean);

  return (
    <Card>
      <EntetePage titre="Reversements aux vendeurs" code="ADM-FIN-08"
                  sousTitre="Le net disponible (ventes clôturées, hors litiges) est reversé à chaque cycle"
                  extra={ecriture && <Button icon={<CalculatorOutlined />} onClick={() => agir(null, 'calculer', 'Cycle du jour calculé.')}>Calculer le cycle du jour</Button>} />
      <Alert type="info" showIcon style={{ marginBottom: 12 }}
             message="Au-delà du seuil de double validation (paramètre ADM-PAR), un second comptable doit valider le cycle avant exécution." />
      <ListeBackOffice identifiant="cycles" chemin={CHEMINS.cycles} colonnes={colonnes} version={version}
                       expandable={{
                         expandedRowRender: (c) => (
                           <Table size="small" rowKey="id" pagination={false} dataSource={c.reversements}
                                  columns={[
                                    { title: 'Vendeur', dataIndex: 'vendeur_nom' }, { title: 'Montant', dataIndex: 'montant', align: 'right', render: fcfa },
                                    { title: 'Statut', dataIndex: 'statut', render: (s) => <TagStatut valeur={s} dictionnaire={STATUTS_REVERSEMENT} /> },
                                    { title: 'Référence', dataIndex: 'reference' }, { title: "Motif d'échec", dataIndex: 'motif_echec' },
                                    { title: 'Exécuté le', dataIndex: 'execute_le', render: dateHeure },
                                  ]} />
                         ),
                       }} />
    </Card>
  );
}
