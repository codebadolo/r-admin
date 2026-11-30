import { Alert, Button, Empty, Space, Statistic, Table, Tabs, Tag, Timeline, Typography } from 'antd';
import { useCallback, useEffect, useState } from 'react';
import { api, CHEMINS, compteVendeur } from '../../api/ressources';
import { useAuth } from '../../auth/AuthContext';
import { peutModifier, peutVoir } from '../../auth/droits';
import BoutonsLigne from '../../components/BoutonsLigne';
import { Proprietes, TiroirFiche } from '../../components/Fiche';
import FormulaireModal from '../../components/FormulaireModal';
import TagStatut, { libelle } from '../../components/TagStatut';
import useAction from '../../hooks/useAction';
import { date, dateHeure, fcfa } from '../../utils/format';
import {
  ETATS_ECRITURE, optionsDe, ROLES_EQUIPE_VENDEUR, STATUTS_CANDIDATURE, STATUTS_COMPTE_REVERSEMENT, STATUTS_DOCUMENT,
  STATUTS_VENDEUR, TYPES_DOCUMENT_VENDEUR, TYPES_ECRITURE,
} from '../../utils/libelles';

const STATUTS_POSSIBLES = optionsDe(STATUTS_VENDEUR).filter((o) => o.value !== 'candidature');

function OngletFinances({ vendeur }) {
  const [compte, setCompte] = useState(null);
  const [erreur, setErreur] = useState(false);
  useEffect(() => { compteVendeur(vendeur.id).then(setCompte).catch(() => setErreur(true)); }, [vendeur.id]);
  if (erreur) return <Alert type="info" message="Compte financier réservé aux comptables et gestionnaires vendeurs." />;
  if (!compte) return null;
  const s = compte.soldes || {};
  return (
    <>
      <Space size={32} style={{ marginBottom: 16 }} wrap>
        <Statistic title="Disponible" value={fcfa(s.disponible)} />
        <Statistic title="En attente" value={fcfa(s.en_attente)} />
        <Statistic title="Bloqué (litiges)" value={fcfa(s.bloque)} />
        <Statistic title="Déjà reversé" value={fcfa(s.reverse ?? s.reversé)} />
      </Space>
      <Table size="small" rowKey="id" dataSource={compte.ecritures} pagination={{ pageSize: 10 }}
             columns={[
               { title: 'Date', dataIndex: 'date', render: dateHeure },
               { title: 'Type', dataIndex: 'type', render: (v) => libelle(TYPES_ECRITURE, v) },
               { title: 'Libellé', dataIndex: 'libelle', ellipsis: true },
               { title: 'Sous-commande', dataIndex: 'sous_commande' },
               { title: 'État', dataIndex: 'etat', render: (v) => <TagStatut valeur={v} dictionnaire={ETATS_ECRITURE} /> },
               { title: 'Montant', dataIndex: 'montant', align: 'right', render: (v) => <span style={{ color: v < 0 ? '#cf1322' : undefined }}>{fcfa(v)}</span> },
             ]} />
    </>
  );
}

/** ADM-VEN-01..13 : dossier vendeur, décisions et suivi. */
export default function FicheVendeur({ id, onFermer, onModifie }) {
  const { utilisateur } = useAuth();
  const ecriture = peutModifier(utilisateur, 'vendeurs');
  const { executer } = useAction();
  const [v, setV] = useState(null);
  const [modale, setModale] = useState(null);

  const charger = useCallback(() => { if (id) api.lire(CHEMINS.vendeurs, id).then(setV); }, [id]);
  useEffect(() => { setV(null); charger(); }, [charger]);

  const agir = async (nom, donnees, succes) => {
    const r = await executer(() => api.action(CHEMINS.vendeurs, id, nom, donnees), succes);
    if (r) { charger(); onModifie?.(); }
    return r;
  };

  const cand = v?.candidature;
  const decisionPossible = ecriture && ['envoyee', 'examen'].includes(cand?.statut);

  const modales = {
    decider: {
      titre: 'Décision sur la candidature', champs: [
        { nom: 'decision', libelle: 'Décision', type: 'select', requis: true, options: [
          { value: 'valider', label: "Valider (passage en période d'essai)" },
          { value: 'complements', label: 'Demander des compléments' },
          { value: 'refuser', label: 'Refuser' }] },
        { nom: 'message', libelle: 'Message au vendeur / motif', type: 'zone' },
        { nom: 'points', libelle: 'Points à corriger (un par ligne)', type: 'zone', aide: 'Pour une demande de compléments.' },
        { nom: 'definitif', libelle: 'Refus définitif', type: 'booleen' },
      ],
      valider: (d) => agir('decider', { ...d, points: (d.points || '').split('\n').map((x) => x.trim()).filter(Boolean) }, 'Décision enregistrée.'),
    },
    statut: {
      titre: 'Changer le statut du vendeur', champs: [
        { nom: 'statut', libelle: 'Nouveau statut', type: 'select', requis: true, options: STATUTS_POSSIBLES },
        { nom: 'motif', libelle: 'Motif (communiqué au vendeur)', type: 'zone', requis: true },
        { nom: 'fin', libelle: 'Fin (suspension temporaire)', type: 'dateheure' },
      ],
      valider: (d) => agir('changer-statut', d, 'Statut modifié.'),
    },
    avertir: {
      titre: 'Avertissement au vendeur', champs: [
        { nom: 'motif', libelle: 'Motif', type: 'zone', requis: true },
        { nom: 'indicateur', libelle: 'Indicateur concerné', type: 'texte', aide: "Ex. taux d'annulation, délai d'expédition" },
        { nom: 'echeance', libelle: 'Échéance de correction', type: 'date' },
      ],
      valider: (d) => agir('avertir', d, 'Avertissement envoyé.'),
    },
  };
  const m = modale && modales[modale];

  const onglets = v ? [
    {
      key: 'profil', label: 'Profil', children: (
        <>
          {v.statut_motif && <Alert type="warning" showIcon style={{ marginBottom: 12 }} message={`Motif du statut : ${v.statut_motif}`} />}
          <Proprietes elements={[
            ['Raison sociale', v.raison_sociale], ['Nom commercial', v.nom_commercial], ['RCCM', v.rccm], ['IFU', v.ifu],
            ['Assujetti TVA', v.assujetti_tva ? 'Oui' : 'Non'], ['Adresse', v.adresse], ['Téléphone', v.telephone_contact],
            ['E-mail', v.email_contact], ['Distributeur agréé', v.distributeur_agree ? 'Oui' : 'Non'],
            ['Paiement à la livraison', v.accepte_paiement_livraison ? 'Accepté' : 'Non'],
            ['Plafond paiement livraison', fcfa(v.plafond_paiement_livraison)], ['Politique de retour', `${v.politique_retour_jours ?? 0} jours`],
            ['Ventes', v.nb_ventes], ['Note', v.note_moyenne ? `${v.note_moyenne} / 5 (${v.nb_notes} avis)` : null],
            ['Opérateur RohStore', v.est_operateur ? 'Oui' : 'Non'], ['Inscrit le', date(v.cree_le)],
          ]} />
        </>
      ),
    },
    {
      key: 'candidature', label: 'Candidature', children: cand ? (
        <>
          <Proprietes elements={[
            ['Statut', <TagStatut valeur={cand.statut} dictionnaire={STATUTS_CANDIDATURE} />], ['Envoyée le', dateHeure(cand.envoyee_le)],
            ['Décidée le', dateHeure(cand.decide_le)], ['Message opérateur', cand.message_operateur], ['Motif de refus', cand.motif_refus],
            ['Points à corriger', cand.points_a_corriger?.length ? cand.points_a_corriger.join(' · ') : null],
          ]} colonnes={1} />
          <Typography.Title level={5}>Historique</Typography.Title>
          <Timeline items={(cand.historique || []).map((h) => ({
            children: <>{libelle(STATUTS_CANDIDATURE, h.statut)} — {dateHeure(h.date)}{h.commentaire ? ` · ${h.commentaire}` : ''}</>,
          }))} />
        </>
      ) : <Empty description="Pas de candidature (vendeur créé par l'opérateur)" />,
    },
    {
      key: 'documents', label: `Documents (${v.documents?.length || 0})`, children: (
        <Table size="small" rowKey="id" dataSource={v.documents} pagination={false}
               columns={[
                 { title: 'Type', dataIndex: 'type', render: (t) => libelle(TYPES_DOCUMENT_VENDEUR, t) },
                 { title: 'Fichier', dataIndex: 'fichier', render: (f) => (f ? <a href={f} target="_blank" rel="noreferrer">Ouvrir</a> : '—') },
                 { title: 'Expire le', dataIndex: 'date_expiration', render: date },
                 { title: 'Statut', dataIndex: 'statut', render: (s) => <TagStatut valeur={s} dictionnaire={STATUTS_DOCUMENT} /> },
                 { title: 'Commentaire', dataIndex: 'commentaire' },
                 ecriture && { title: '', key: 'a', render: (_, d) => d.statut === 'en_attente' && (
                   <BoutonsLigne actions={[
                     { libelle: 'Valider', primaire: true, onClick: () => agir('valider-document', { document: d.id, accepte: true }, 'Document validé.') },
                     { libelle: 'Refuser', danger: true, onClick: () => agir('valider-document', { document: d.id, accepte: false, commentaire: 'Document illisible ou non conforme' }, 'Document refusé.') },
                   ]} />) },
               ].filter(Boolean)} />
      ),
    },
    {
      key: 'reversement', label: 'Comptes de reversement', children: (
        <Table size="small" rowKey="id" dataSource={v.comptes_reversement} pagination={false}
               columns={[
                 { title: 'Type', dataIndex: 'type', render: (t) => (t === 'banque' ? 'Banque' : 'Mobile Money') },
                 { title: 'Opérateur / banque', key: 'o', render: (_, c) => c.operateur_mobile || c.banque },
                 { title: 'Numéro / RIB', key: 'n', render: (_, c) => c.numero || c.rib },
                 { title: 'Titulaire', dataIndex: 'titulaire' },
                 { title: 'Statut', dataIndex: 'statut', render: (s) => <TagStatut valeur={s} dictionnaire={STATUTS_COMPTE_REVERSEMENT} /> },
                 ecriture && { title: '', key: 'a', render: (_, c) => c.statut === 'en_validation' && (
                   <BoutonsLigne actions={[
                     { libelle: 'Valider', primaire: true, onClick: () => agir('valider-compte', { compte: c.id, accepte: true }, 'Compte validé.') },
                     { libelle: 'Refuser', danger: true, onClick: () => agir('valider-compte', { compte: c.id, accepte: false }, 'Compte refusé.') },
                   ]} />) },
               ].filter(Boolean)} />
      ),
    },
    {
      key: 'equipe', label: 'Équipe', children: (
        <Table size="small" rowKey="id" dataSource={v.equipe} pagination={false}
               columns={[
                 { title: 'Membre', dataIndex: 'utilisateur_nom' }, { title: 'Identifiant', dataIndex: 'identifiant' },
                 { title: 'Rôle', dataIndex: 'role', render: (r) => libelle(ROLES_EQUIPE_VENDEUR, r) },
                 { title: 'Actif', dataIndex: 'actif', render: (a) => (a ? <Tag color="green">Oui</Tag> : <Tag>Non</Tag>) },
               ]} />
      ),
    },
    peutVoir(utilisateur, 'reversements') && { key: 'finances', label: 'Compte financier', children: <OngletFinances vendeur={v} /> },
  ].filter(Boolean) : [];

  return (
    <TiroirFiche ouvert={Boolean(id)} onFermer={onFermer} chargement={!v}
                 titre={v ? <Space>{v.nom_commercial}<TagStatut valeur={v.statut} dictionnaire={STATUTS_VENDEUR} /></Space> : 'Vendeur'}
                 extra={v && ecriture && (
                   <Space wrap>
                     {cand?.statut === 'envoyee' && <Button onClick={() => agir('examiner', {}, 'Dossier pris en charge.')}>Prendre en charge</Button>}
                     {decisionPossible && <Button type="primary" onClick={() => setModale('decider')}>Décider</Button>}
                     {v.statut !== 'candidature' && <Button onClick={() => setModale('statut')}>Changer le statut</Button>}
                     {v.statut !== 'candidature' && <Button danger onClick={() => setModale('avertir')}>Avertir</Button>}
                   </Space>
                 )}>
      {v && <Tabs items={onglets} />}
      {m && <FormulaireModal ouvert titre={m.titre} champs={m.champs} onValider={m.valider} onFermer={() => setModale(null)} />}
    </TiroirFiche>
  );
}
