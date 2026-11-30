import { BellOutlined } from '@ant-design/icons';
import { Badge, Button, Empty, List, Popover, Typography } from 'antd';
import { useCallback, useEffect, useState } from 'react';
import { notifications } from '../api/ressources';
import { dateHeure } from '../utils/format';

const RAFRAICHISSEMENT_MS = 60_000;

/** NOT-01 : cloche avec compteur de non-lues. */
export default function ClocheNotifications() {
  const [nonLues, setNonLues] = useState(0);
  const [liste, setListe] = useState([]);
  const [ouvert, setOuvert] = useState(false);

  const rafraichir = useCallback(() => notifications.compteur().then(setNonLues).catch(() => {}), []);

  useEffect(() => {
    rafraichir();
    const id = setInterval(rafraichir, RAFRAICHISSEMENT_MS);
    return () => clearInterval(id);
  }, [rafraichir]);

  useEffect(() => {
    if (ouvert) notifications.liste({ par_page: 10 }).then((d) => setListe(d.results || d)).catch(() => {});
  }, [ouvert]);

  const toutLire = async () => {
    await notifications.toutLire();
    setNonLues(0);
    setListe((l) => l.map((n) => ({ ...n, lue: true })));
  };

  const contenu = liste.length ? (
    <List size="small" style={{ width: 340, maxHeight: 400, overflow: 'auto' }} dataSource={liste}
          renderItem={(n) => (
            <List.Item style={{ opacity: n.lue ? 0.6 : 1 }}>
              <List.Item.Meta title={n.titre || n.evenement} description={
                <>
                  <Typography.Paragraph ellipsis={{ rows: 2 }} style={{ marginBottom: 0 }}>{n.message || n.texte}</Typography.Paragraph>
                  <Typography.Text type="secondary" style={{ fontSize: 12 }}>{dateHeure(n.cree_le || n.date)}</Typography.Text>
                </>
              } />
            </List.Item>
          )} />
  ) : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Aucune notification" />;

  return (
    <Popover trigger="click" placement="bottomRight" open={ouvert} onOpenChange={setOuvert}
             title={<div style={{ display: 'flex', justifyContent: 'space-between' }}>
               Notifications {nonLues > 0 && <Button size="small" type="link" onClick={toutLire}>Tout marquer comme lu</Button>}
             </div>}
             content={contenu}>
      <Badge count={nonLues} size="small">
        <BellOutlined style={{ fontSize: 20, cursor: 'pointer' }} aria-label="Notifications" />
      </Badge>
    </Popover>
  );
}
