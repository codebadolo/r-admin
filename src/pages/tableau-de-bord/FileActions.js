import { Badge, Card, Col, Empty, Row, Typography } from 'antd';
import { useNavigate } from 'react-router-dom';

/** ADM-TB-02 / ADM-TB-05 : compteurs cliquables, déjà filtrés selon le rôle par le backend. */
export default function FileActions({ actions }) {
  const navigate = useNavigate();
  if (!actions?.length) return <Empty description="Aucune file d'actions pour votre rôle" />;
  const triees = [...actions].sort((a, b) => (b.nombre > 0) - (a.nombre > 0));
  return (
    <Row gutter={[12, 12]}>
      {triees.map((a) => (
        <Col key={a.code} xs={24} sm={12} lg={8} xxl={6}>
          <Card size="small" className="rs-carte-action" onClick={() => navigate(a.lien)}
                role="link" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && navigate(a.lien)}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <Typography.Text type={a.nombre ? undefined : 'secondary'}>{a.libelle}</Typography.Text>
              <Badge count={a.nombre} showZero overflowCount={999}
                     color={a.nombre ? '#f57c00' : '#d9d9d9'} style={{ color: a.nombre ? '#fff' : '#595959' }} />
            </div>
          </Card>
        </Col>
      ))}
    </Row>
  );
}
