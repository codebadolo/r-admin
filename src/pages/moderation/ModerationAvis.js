import { Card, Col, Rate, Row, Statistic, Typography } from 'antd';
import { useCallback, useEffect, useState } from 'react';
import { api, CHEMINS } from '../../api/ressources';
import { useAuth } from '../../auth/AuthContext';
import { peutModifier } from '../../auth/droits';
import BoutonsLigne from '../../components/BoutonsLigne';
import EntetePage from '../../components/EntetePage';
import FormulaireModal from '../../components/FormulaireModal';
import ListeBackOffice from '../../components/ListeBackOffice';
import useAction from '../../hooks/useAction';
import { dateHeure } from '../../utils/format';

const LIBELLES_FILES = {
  avis: 'Avis produits', reponses_avis: 'Réponses des vendeurs', notes_vendeurs: 'Notes vendeurs', questions: 'Questions',
  reponses: 'Réponses aux questions', signalements: 'Signalements',
};

/** ADM-MOD-01/05 : avis, notes vendeurs, questions-réponses et signalements. */
export default function ModerationAvis() {
  const { utilisateur } = useAuth();
  const ecriture = peutModifier(utilisateur, 'moderation');
  const { executer } = useAction();
  const [files, setFiles] = useState({});
  const [refus, setRefus] = useState(null);
  const [version, setVersion] = useState(0);

  const chargerFiles = useCallback(() => api.get(`${CHEMINS.moderation}files/`).then(setFiles).catch(() => {}), []);
  useEffect(() => { chargerFiles(); }, [chargerFiles, version]);

  const decider = async (id, decision, motif = '') => {
    const r = await executer(() => api.action(CHEMINS.moderation, null, 'decider', { type: 'avis', id, decision, motif }),
      decision === 'publier' ? 'Avis publié.' : 'Avis refusé.');
    if (r) setVersion((x) => x + 1);
    return r;
  };

  const colonnes = [
    { title: 'Note', dataIndex: 'note', key: 'note', render: (n) => <Rate disabled value={n} style={{ fontSize: 14 }} /> },
    { title: 'Titre', dataIndex: 'titre', key: 'titre' },
    { title: 'Commentaire', dataIndex: 'commentaire', key: 'commentaire', width: 380,
      render: (c) => <Typography.Paragraph ellipsis={{ rows: 2, expandable: true, symbol: 'plus' }} style={{ margin: 0 }}>{c}</Typography.Paragraph> },
    { title: 'Achat vérifié', dataIndex: 'achat_verifie', key: 'achat_verifie', render: (v) => (v === false ? 'Non' : 'Oui') },
    { title: 'Déposé le', dataIndex: 'cree_le', key: 'cree_le', render: dateHeure },
    ecriture && { title: '', key: 'a', render: (_, a) => (
      <BoutonsLigne actions={[
        { libelle: 'Publier', primaire: true, onClick: () => decider(a.id, 'publier') },
        { libelle: 'Refuser', danger: true, onClick: () => setRefus(a) },
      ]} />) },
  ].filter(Boolean);

  return (
    <Card>
      <EntetePage titre="Avis et questions" code="ADM-MOD-01" sousTitre="Contenus déposés par les acheteurs et les vendeurs, en attente de modération" />
      <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
        {Object.entries(LIBELLES_FILES).map(([cle, lib]) => (
          <Col key={cle} xs={12} md={8} xl={4}><Card size="small"><Statistic title={lib} value={files[cle] ?? '—'} /></Card></Col>
        ))}
      </Row>
      <Typography.Title level={5}>Avis produits en attente</Typography.Title>
      <ListeBackOffice identifiant="moderation-avis" chemin={CHEMINS.moderation} colonnes={colonnes} version={version} />
      <FormulaireModal ouvert={Boolean(refus)} danger titre="Refuser l'avis" texteValider="Refuser"
                       champs={[{ nom: 'motif', libelle: "Motif (communiqué à l'auteur)", type: 'select', requis: true, options: [
                         'Propos injurieux ou discriminatoires', 'Contenu sans rapport avec le produit', 'Coordonnées personnelles ou lien externe',
                         'Avis sur la livraison plutôt que sur le produit', 'Faux avis / contenu promotionnel'].map((m) => ({ value: m, label: m })) }]}
                       onFermer={() => setRefus(null)} onValider={(v) => decider(refus.id, 'refuser', v.motif)} />
    </Card>
  );
}
