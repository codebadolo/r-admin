import { Alert, Space } from 'antd';
import { Link } from 'react-router-dom';

const TYPES = { erreur: 'error', avertissement: 'warning', info: 'info' };

/** ADM-TB-04 : anomalies détectées par le backend. */
export default function Alertes({ alertes }) {
  if (!alertes?.length) return null;
  return (
    <Space direction="vertical" style={{ width: '100%' }}>
      {alertes.map((a, i) => (
        <Alert key={`${a.code}-${i}`} type={TYPES[a.niveau] || 'info'} showIcon message={a.message}
               action={a.lien ? <Link to={a.lien}>Voir</Link> : null} />
      ))}
    </Space>
  );
}
