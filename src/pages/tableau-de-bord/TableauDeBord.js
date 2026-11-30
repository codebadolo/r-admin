import { ReloadOutlined } from '@ant-design/icons';
import { Alert, Button, Card, Col, Row, Segmented, Skeleton, Space, Typography } from 'antd';
import { useCallback, useEffect, useState } from 'react';
import { messageErreur } from '../../api/client';
import { tableauDeBord } from '../../api/ressources';
import { useAuth } from '../../auth/AuthContext';
import { dateHeure } from '../../utils/format';
import Alertes from './Alertes';
import CarteIndicateur from './CarteIndicateur';
import FileActions from './FileActions';
import Graphiques from './Graphiques';

const RAFRAICHISSEMENT_MS = 5 * 60_000;
const PERIODES = [{ label: '7 j', value: 7 }, { label: '30 j', value: 30 }, { label: '90 j', value: 90 }];

/** Tableau de bord opérateur — CDC §5.1 (ADM-TB-01 à 05). */
export default function TableauDeBord() {
  const { utilisateur } = useAuth();
  const [jours, setJours] = useState(30);
  const [donnees, setDonnees] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(null);
  const [majLe, setMajLe] = useState(null);

  const charger = useCallback(() => {
    setChargement(true);
    tableauDeBord(jours)
      .then((d) => { setDonnees(d); setErreur(null); setMajLe(new Date()); })
      .catch((e) => setErreur(messageErreur(e, 'Impossible de charger le tableau de bord.')))
      .finally(() => setChargement(false));
  }, [jours]);

  useEffect(() => {
    charger();
    const id = setInterval(charger, RAFRAICHISSEMENT_MS);
    return () => clearInterval(id);
  }, [charger]);

  return (
    <Space direction="vertical" size={16} style={{ width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <div>
          <Typography.Title level={3} style={{ margin: 0 }}>Bonjour {utilisateur?.prenom || ''}</Typography.Title>
          <Typography.Text type="secondary">
            Activité du jour, tous vendeurs confondus{majLe ? ` · mis à jour ${dateHeure(majLe)}` : ''}
          </Typography.Text>
        </div>
        <Space>
          <Segmented options={PERIODES} value={jours} onChange={setJours} />
          <Button icon={<ReloadOutlined />} onClick={charger} loading={chargement}>Actualiser</Button>
        </Space>
      </div>

      {erreur && <Alert type="error" showIcon message={erreur} />}

      {!donnees && chargement ? <Skeleton active paragraph={{ rows: 10 }} /> : donnees && (
        <>
          <Alertes alertes={donnees.alertes} />

          <Row gutter={[12, 12]}>
            {donnees.indicateurs.map((i) => (
              <Col key={i.code} xs={24} sm={12} lg={8} xxl={4}><CarteIndicateur indicateur={i} /></Col>
            ))}
          </Row>

          <Card size="small" title="File d'actions">
            <FileActions actions={donnees.file_actions} />
          </Card>

          <Graphiques graphiques={donnees.graphiques} />
        </>
      )}
    </Space>
  );
}
