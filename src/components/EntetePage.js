import { Typography } from 'antd';

export default function EntetePage({ titre, code, sousTitre, extra }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
      <div>
        <Typography.Title level={3} style={{ margin: 0 }}>
          {titre} {code && <Typography.Text type="secondary" style={{ fontSize: 13, fontWeight: 400 }}>{code}</Typography.Text>}
        </Typography.Title>
        {sousTitre && <Typography.Text type="secondary">{sousTitre}</Typography.Text>}
      </div>
      {extra}
    </div>
  );
}
