import { Button, Card, Empty, Input, Modal, Space, Table, Tag, Typography } from 'antd';
import { useCallback, useEffect, useState } from 'react';
import { api, CHEMINS } from '../../api/ressources';
import { useAuth } from '../../auth/AuthContext';
import { peutModifier } from '../../auth/droits';
import EntetePage from '../../components/EntetePage';
import useAction from '../../hooks/useAction';
import { dateHeure } from '../../utils/format';

/** ADM-MOD-05 + MSG : questions / réponses publiques des fiches produits et messages signalés entre acheteurs et vendeurs. */
export default function ModerationQuestionsMessages() {
  const { utilisateur } = useAuth();
  const ecriture = peutModifier(utilisateur, 'moderation');
  const { executer } = useAction();
  const [questions, setQuestions] = useState(null);
  const [messages, setMessages] = useState(null);

  const charger = useCallback(() => {
    api.get(`${CHEMINS.moderation}questions-en-attente/`).then(setQuestions).catch(() => setQuestions([]));
    api.get(CHEMINS.messagesSignales).then(setMessages).catch(() => setMessages([]));
  }, []);
  useEffect(() => { charger(); }, [charger]);

  const decider = async (item, decision) => {
    let motif = '';
    if (decision === 'refuser') {
      motif = await new Promise((resolve) => {
        let valeur = '';
        Modal.confirm({
          title: 'Motif du refus', content: <Input.TextArea rows={3} onChange={(e) => { valeur = e.target.value; }} />,
          okText: 'Refuser', cancelText: 'Annuler', onOk: () => resolve(valeur || 'Contenu non conforme à la charte'), onCancel: () => resolve(null),
        });
      });
      if (motif === null) return;
    }
    const r = await executer(() => api.action(CHEMINS.moderation, null, 'decider', { type: item.type, id: item.id, decision, motif }),
      decision === 'publier' ? 'Publié sur la fiche produit.' : 'Refusé.');
    if (r) charger();
  };

  const moderer = async (m, masquer, fermer = false) => {
    const r = await executer(() => api.action(CHEMINS.messagesSignales, m.id, 'moderer', { masquer, fermer_conversation: fermer }),
      masquer ? 'Message masqué.' : 'Signalement classé : message conservé.');
    if (r) charger();
  };

  return (
    <Card>
      <EntetePage titre="Questions et messages" code="ADM-MOD-05" sousTitre="Questions publiques des fiches produits et messages signalés dans la messagerie" />
      <Typography.Title level={5}>Questions et réponses à publier</Typography.Title>
      <Table rowKey={(r) => `${r.type}-${r.id}`} loading={questions === null} dataSource={questions ?? []} pagination={{ pageSize: 10 }}
        locale={{ emptyText: <Empty description="Rien à modérer" /> }}
        columns={[
          { title: 'Type', dataIndex: 'type', render: (t) => <Tag color={t === 'question' ? 'blue' : 'green'}>{t === 'question' ? 'Question' : 'Réponse'}</Tag> },
          { title: 'Produit', dataIndex: 'produit', width: 260 },
          { title: 'Texte', dataIndex: 'texte', render: (t, r) => <>{r.question && <Typography.Text type="secondary">Q : {r.question}<br /></Typography.Text>}{t}</> },
          { title: 'Auteur', dataIndex: 'auteur' },
          { title: 'Déposé le', dataIndex: 'cree_le', render: dateHeure },
          ecriture && { title: '', key: 'a', render: (_, r) => (
            <Space><Button type="primary" size="small" onClick={() => decider(r, 'publier')}>Publier</Button>
              <Button danger size="small" onClick={() => decider(r, 'refuser')}>Refuser</Button></Space>) },
        ].filter(Boolean)} />
      <Typography.Title level={5} style={{ marginTop: 24 }}>Messages signalés</Typography.Title>
      <Table rowKey="id" loading={messages === null} dataSource={messages ?? []} pagination={{ pageSize: 10 }}
        locale={{ emptyText: <Empty description="Aucun message signalé" /> }}
        columns={[
          { title: 'Conversation', dataIndex: 'sujet', render: (s, m) => <>{s}<br /><Typography.Text type="secondary">{m.vendeur}</Typography.Text></> },
          { title: 'Auteur', dataIndex: 'role', render: (r) => (r === 'vendeur' ? 'Vendeur' : r === 'acheteur' ? 'Acheteur' : r) },
          { title: 'Message', dataIndex: 'texte_original', width: 380 },
          { title: 'Motif du signalement', dataIndex: 'motif_signalement' },
          { title: 'Date', dataIndex: 'date', render: dateHeure },
          ecriture && { title: '', key: 'a', render: (_, m) => (
            <Space wrap><Button danger size="small" onClick={() => moderer(m, true)}>Masquer</Button>
              <Button danger size="small" onClick={() => moderer(m, true, true)}>Masquer et fermer la conversation</Button>
              <Button size="small" onClick={() => moderer(m, false)}>Conserver</Button></Space>) },
        ].filter(Boolean)} />
    </Card>
  );
}
