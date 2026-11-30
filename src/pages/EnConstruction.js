import { Card, Result } from 'antd';

/** Rubrique prévue par le CDC mais pas encore développée dans ce back-office. */
export default function EnConstruction({ titre, code }) {
  return (
    <Card>
      <Result status="info" title={titre} subTitle={`Rubrique ${code || ''} prévue au cahier des charges — écran en cours de développement.`} />
    </Card>
  );
}
