import { Alert, Button, Checkbox, Input, List, Space, Table, Tag, Typography } from 'antd';
import { useCallback, useEffect, useState } from 'react';
import { api, CHEMINS } from '../../api/ressources';
import { useAuth } from '../../auth/AuthContext';
import { peutModifier } from '../../auth/droits';
import { Proprietes, TiroirFiche } from '../../components/Fiche';
import FormulaireModal from '../../components/FormulaireModal';
import TagStatut, { libelle } from '../../components/TagStatut';
import useAction from '../../hooks/useAction';
import { dateHeure, fcfa } from '../../utils/format';
import { DECISIONS_RECLAMATION, MOTIFS_RECLAMATION, optionsDe, STATUTS_RECLAMATION } from '../../utils/libelles';

const OUVERTES = ['ouverte', 'attente_vendeur', 'proposition', 'retour_en_cours', 'mediation'];
const COULEURS_ROLE = { acheteur: 'blue', vendeur: 'purple', rohstore: 'orange' };

/** ADM-SAV-05/06 : médiation (échanges, notes internes) et décision motivée de RohStore. */
export default function FicheReclamation({ id, onFermer, onModifie }) {
  const { utilisateur } = useAuth();
  const ecriture = peutModifier(utilisateur, 'serviceClient');
  const { executer } = useAction();
  const [r, setR] = useState(null);
  const [texte, setTexte] = useState('');
  const [interne, setInterne] = useState(false);
  const [decision, setDecision] = useState(false);

  const charger = useCallback(() => { if (id) api.lire(CHEMINS.reclamations, id).then(setR); }, [id]);
  useEffect(() => { setR(null); charger(); }, [charger]);

  const envoyer = async () => {
    if (!texte.trim()) return;
    const res = await executer(() => api.action(CHEMINS.reclamations, id, 'message', { texte, interne }), interne ? 'Note interne ajoutée.' : 'Message envoyé aux parties.');
    if (res) { setR(res); setTexte(''); }
  };

  return (
    <TiroirFiche ouvert={Boolean(id)} onFermer={onFermer} chargement={!r} largeur={860}
                 titre={r && <Space>Réclamation {r.numero}<TagStatut valeur={r.statut} dictionnaire={STATUTS_RECLAMATION} /></Space>}
                 extra={r && ecriture && OUVERTES.includes(r.statut) && <Button type="primary" onClick={() => setDecision(true)}>Décider</Button>}>
      {r && (
        <>
          {r.statut === 'mediation' && <Alert type="warning" showIcon style={{ marginBottom: 12 }} message="Médiation demandée : RohStore doit trancher par une décision motivée." />}
          <Proprietes elements={[
            ['Sous-commande', r.sous_commande_numero], ['Motif', libelle(MOTIFS_RECLAMATION, r.motif)],
            ['Solution souhaitée', r.solution_souhaitee], ['Garantie', r.garantie ? 'Oui' : 'Non'],
            ['Échéance de réponse vendeur', dateHeure(r.echeance_reponse)], ['Ouverte le', dateHeure(r.cree_le)],
            ['Décision', r.decision ? libelle(DECISIONS_RECLAMATION, r.decision) : null], ['Remboursé', r.montant_rembourse ? fcfa(r.montant_rembourse) : null],
            ['Frais à la charge de', r.frais_a_charge], ['Motif de décision', r.motif_decision],
          ]} />
          <Typography.Title level={5}>Description de l'acheteur</Typography.Title>
          <Typography.Paragraph style={{ background: '#fafafa', padding: 12, borderRadius: 6 }}>{r.description}</Typography.Paragraph>
          <Table size="small" rowKey="ligne" pagination={false} dataSource={r.lignes} style={{ marginBottom: 16 }}
                 columns={[{ title: 'Article concerné', dataIndex: 'titre' }, { title: 'Quantité', dataIndex: 'quantite', align: 'right' }]} />
          {r.propositions?.length > 0 && (
            <>
              <Typography.Title level={5}>Propositions du vendeur</Typography.Title>
              <List size="small" bordered style={{ marginBottom: 16 }} dataSource={r.propositions}
                    renderItem={(p) => <List.Item>{p.type} {p.montant ? `· ${fcfa(p.montant)}` : ''} — {p.statut} · {p.message}</List.Item>} />
            </>
          )}
          <Typography.Title level={5}>Échanges</Typography.Title>
          <List size="small" dataSource={r.messages} locale={{ emptyText: 'Aucun message' }} style={{ marginBottom: 12 }}
                renderItem={(m) => (
                  <List.Item style={m.interne ? { background: '#fffbe6' } : undefined}>
                    <List.Item.Meta title={<Space><Tag color={COULEURS_ROLE[m.role]}>{m.role}</Tag>{m.interne && <Tag>Note interne</Tag>}
                      <Typography.Text type="secondary">{dateHeure(m.date)}</Typography.Text></Space>} description={m.texte} />
                  </List.Item>
                )} />
          {ecriture && (
            <Space.Compact direction="vertical" style={{ width: '100%' }}>
              <Input.TextArea rows={3} value={texte} onChange={(e) => setTexte(e.target.value)} placeholder="Écrire aux parties ou ajouter une note interne…" />
              <Space style={{ marginTop: 8 }}>
                <Checkbox checked={interne} onChange={(e) => setInterne(e.target.checked)}>Note interne (non visible des parties)</Checkbox>
                <Button onClick={envoyer} disabled={!texte.trim()}>Envoyer</Button>
              </Space>
            </Space.Compact>
          )}
        </>
      )}
      <FormulaireModal ouvert={decision} titre="Décision de RohStore" texteValider="Rendre la décision"
                       champs={[
                         { nom: 'decision', libelle: 'Décision', type: 'select', requis: true, options: optionsDe(DECISIONS_RECLAMATION) },
                         { nom: 'montant', libelle: 'Montant (remboursement partiel)', type: 'fcfa' },
                         { nom: 'frais_a_charge', libelle: 'Frais à la charge de', type: 'select', requis: true,
                           options: [{ value: 'vendeur', label: 'Vendeur' }, { value: 'acheteur', label: 'Acheteur' }, { value: 'operateur', label: 'RohStore (geste commercial)' }] },
                         { nom: 'motif', libelle: 'Motif rédigé (communiqué aux deux parties)', type: 'zone', requis: true, lignes: 4 },
                       ]}
                       valeursInitiales={{ frais_a_charge: 'vendeur' }} onFermer={() => setDecision(false)}
                       onValider={async (v) => {
                         const res = await executer(() => api.action(CHEMINS.reclamations, id, 'decider', v), 'Décision rendue.');
                         if (res) { setR(res); onModifie?.(); }
                         return res;
                       }} />
    </TiroirFiche>
  );
}
