import { PlusOutlined } from '@ant-design/icons';
import { Breadcrumb, Button, Card, Descriptions, Empty, List, Space, Table, Tabs, Tag, Timeline, Typography } from 'antd';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api, CHEMINS } from '../../api/ressources';
import { useAuth } from '../../auth/AuthContext';
import { peutModifier } from '../../auth/droits';
import EntetePage from '../../components/EntetePage';
import { Proprietes, TiroirFiche } from '../../components/Fiche';
import FormulaireModal from '../../components/FormulaireModal';
import ListeBackOffice from '../../components/ListeBackOffice';
import TagStatut, { libelle } from '../../components/TagStatut';
import useAction from '../../hooks/useAction';
import useOptions, { libelleOption } from '../../hooks/useOptions';
import { dateHeure, fcfa } from '../../utils/format';
import { ETATS_PRODUIT, optionsDe, STATUTS_OFFRE, STATUTS_PRODUIT } from '../../utils/libelles';
import CreationFiche from './CreationFiche';

export function useReferentielCatalogue() {
  const categories = useOptions(CHEMINS.categories, 'nom', 'id', {});
  const marques = useOptions(CHEMINS.marques, 'nom', 'id', {});
  return { categories, marques };
}

const DECISIONS = {
  valider: { titre: 'Valider la fiche', champs: [], danger: false },
  refuser: { titre: 'Refuser la fiche', champs: [{ nom: 'motif', libelle: 'Motif (communiqué au vendeur)', type: 'zone', requis: true }], danger: true },
  desactiver: { titre: 'Désactiver la fiche (masque toutes ses offres)', champs: [{ nom: 'motif', libelle: 'Motif', type: 'zone', requis: true }], danger: true },
};

/** Modale de décision de modération sur une fiche (ADM-MOD-02). */
export function ModerationFiche({ produit, decision, onFermer, onFait }) {
  const { executer } = useAction();
  if (!produit || !decision) return null;
  const d = DECISIONS[decision];
  return (
    <FormulaireModal ouvert titre={`${d.titre} — ${produit.titre}`} danger={d.danger} texteValider="Confirmer"
                     champs={d.champs.length ? d.champs : [{ nom: 'motif', libelle: 'Commentaire (facultatif)', type: 'zone' }]}
                     onFermer={onFermer}
                     onValider={async (v) => {
                       const r = await executer(() => api.action(CHEMINS.produits, produit.id, 'moderer', { decision, ...v }), 'Décision enregistrée.');
                       if (r) onFait?.();
                       return r;
                     }} />
  );
}

export function FicheProduit({ id, onFermer, onModifie }) {
  const { utilisateur } = useAuth();
  const ecriture = peutModifier(utilisateur, 'catalogue');
  const { marques } = useReferentielCatalogue();
  const [p, setP] = useState(null);
  const [offres, setOffres] = useState([]);
  const [historique, setHistorique] = useState([]);
  const [edition, setEdition] = useState(false);
  const [decision, setDecision] = useState(null);

  const charger = () => {
    if (!id) return;
    api.lire(CHEMINS.produits, id).then(setP);
    api.get(CHEMINS.offres, { produit: id, par_page: 100 }).then((d) => setOffres(d.results || d)).catch(() => {});
    api.get(`${CHEMINS.produits}${id}/historique/`).then(setHistorique).catch(() => {});
  };
  useEffect(() => { setP(null); charger(); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const fait = () => { charger(); onModifie?.(); };
  return (
    <TiroirFiche ouvert={Boolean(id)} onFermer={onFermer} chargement={!p}
                 titre={p ? <Space>{p.titre}<TagStatut valeur={p.statut} dictionnaire={STATUTS_PRODUIT} /></Space> : 'Fiche produit'}
                 extra={p && ecriture && (
                   <Space>
                     <Button onClick={() => setEdition(true)}>Modifier</Button>
                     {p.statut !== 'publiee' && <Button type="primary" onClick={() => setDecision('valider')}>Publier</Button>}
                     {p.statut === 'moderation' && <Button danger onClick={() => setDecision('refuser')}>Refuser</Button>}
                     {p.statut === 'publiee' && <Button danger onClick={() => setDecision('desactiver')}>Désactiver</Button>}
                   </Space>
                 )}>
      {p && (
        <>
          {p.motif_refus && <Typography.Paragraph type="danger">Motif de refus : {p.motif_refus}</Typography.Paragraph>}
          <Breadcrumb style={{ marginBottom: 8 }} items={(p.fil_ariane || []).map((n) => ({ title: n }))} />
          <Space size={16} wrap style={{ marginBottom: 12 }}>
            <Typography.Text>Réf. fabricant : <Typography.Text strong copyable>{p.reference_fabricant}</Typography.Text></Typography.Text>
            <Typography.Text>EAN : <Typography.Text strong>{(p.eans_codes || []).join(', ') || '—'}</Typography.Text></Typography.Text>
            <Typography.Text>SKU : <Typography.Text strong>{p.sku}</Typography.Text></Typography.Text>
            <Typography.Text>Marque : <Typography.Text strong>{libelleOption(marques, p.marque)}</Typography.Text></Typography.Text>
          </Space>
          {p.points_forts?.length > 0 && (
            <ul style={{ paddingLeft: 20, marginTop: 0 }}>{p.points_forts.map((x) => <li key={x}>{x}</li>)}</ul>
          )}
          <Tabs items={[
            { key: 'specs', label: 'Caractéristiques techniques', children: p.caracteristiques?.length ? (
              p.caracteristiques.map((g) => (
                <Descriptions key={g.groupe} size="small" bordered column={1} title={g.groupe} style={{ marginBottom: 16 }}
                              labelStyle={{ width: '45%' }}
                              items={g.valeurs.map((v) => ({ key: v.code, label: v.nom, children: v.valeur }))} />
              ))
            ) : <Empty description="Aucune caractéristique renseignée" /> },
            { key: 'description', label: 'Description', children: (
              <>
                <Typography.Paragraph style={{ whiteSpace: 'pre-line' }}>{p.description || 'Pas de description.'}</Typography.Paragraph>
                {p.consignes_securite && <Typography.Paragraph type="warning">{p.consignes_securite}</Typography.Paragraph>}
              </>) },
            { key: 'logistique', label: 'Logistique et fabricant', children: (
              <Proprietes colonnes={1} elements={[
                ['Gamme / modèle', [p.gamme, p.modele].filter(Boolean).join(' · ')],
                ['Poids', p.poids_kg ? `${Number(p.poids_kg).toLocaleString('fr-FR')} kg` : null],
                ['Dimensions (L × P × H)', p.largeur_mm ? `${p.largeur_mm} × ${p.longueur_mm} × ${p.hauteur_mm} mm` : null],
                ...Object.entries(p.fabricant_infos || {}).map(([k, v]) => [k.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase()), String(v)]),
                ['Mots-clés', p.mots_cles], ['Proposée par un vendeur', p.cree_par_vendeur ? 'Oui' : 'Non'], ['Modifiée le', dateHeure(p.modifie_le)],
              ]} />) },
            { key: 'offres', label: `Offres (${offres.length})`, children: (
              <Table size="small" rowKey="id" dataSource={offres} pagination={false}
                     columns={[
                       { title: 'Vendeur', dataIndex: 'vendeur_nom' }, { title: 'État', dataIndex: 'etat', render: (e) => libelle(ETATS_PRODUIT, e) },
                       { title: 'Prix HT', dataIndex: 'prix_ht', align: 'right', render: fcfa },
                       { title: 'Prix TTC', dataIndex: 'prix_ttc', align: 'right', render: fcfa },
                       { title: 'Statut', dataIndex: 'statut', render: (s) => <TagStatut valeur={s} dictionnaire={STATUTS_OFFRE} /> },
                     ]} />) },
            { key: 'lies', label: `Produits liés (${p.produits_lies?.length || 0})`, children: (
              <List size="small" dataSource={p.produits_lies || []} locale={{ emptyText: 'Aucun produit lié' }}
                    renderItem={(l) => <List.Item><Tag color={l.type === 'accessoire' ? 'blue' : 'purple'}>{l.type}</Tag>{l.titre}</List.Item>} />) },
            { key: 'historique', label: 'Historique', children: (
              <Timeline items={historique.map((h) => ({ children: <>{h.action} — {dateHeure(h.date)} {h.auteur__email && `· ${h.auteur__email}`}</> }))} />) },
          ]} />
        </>
      )}
      <CreationFiche ouvert={edition} produit={p} marques={marques} onFermer={() => setEdition(false)} onCree={fait} />
      <ModerationFiche produit={p} decision={decision} onFermer={() => setDecision(null)} onFait={fait} />
    </TiroirFiche>
  );
}

/** ADM-REF-07/08 : fiches produits communes à tous les vendeurs. */
export default function ListeProduits() {
  const { utilisateur } = useAuth();
  const ecriture = peutModifier(utilisateur, 'catalogue');
  const { categories, marques } = useReferentielCatalogue();
  const [params] = useSearchParams();
  const [ouvert, setOuvert] = useState(() => (params.get('id') ? Number(params.get('id')) : null));
  const [creation, setCreation] = useState(false);
  const [version, setVersion] = useState(0);

  const colonnes = [
    { title: 'Titre', dataIndex: 'titre', key: 'titre', tri: 'titre' },
    { title: 'SKU', dataIndex: 'sku', key: 'sku' },
    { title: 'Réf. fabricant', dataIndex: 'reference_fabricant', key: 'reference_fabricant' },
    { title: 'Marque', dataIndex: 'marque', key: 'marque', render: (v) => libelleOption(marques, v), exportValeur: (l) => libelleOption(marques, l.marque) },
    { title: 'Catégorie', dataIndex: 'categorie', key: 'categorie', render: (v) => libelleOption(categories, v), exportValeur: (l) => libelleOption(categories, l.categorie) },
    { title: 'Statut', dataIndex: 'statut', key: 'statut', render: (v) => <TagStatut valeur={v} dictionnaire={STATUTS_PRODUIT} />, exportValeur: (l) => libelle(STATUTS_PRODUIT, l.statut) },
    { title: 'Modifiée le', dataIndex: 'modifie_le', key: 'modifie_le', tri: 'modifie_le', render: dateHeure },
  ];
  const filtres = [
    { nom: 'statut', libelle: 'Statut', options: optionsDe(STATUTS_PRODUIT) },
    { nom: 'categorie', libelle: 'Catégorie', options: categories },
    { nom: 'marque', libelle: 'Marque', options: marques },
  ];
  const actions = ecriture ? [{
    cle: 'desactiver', libelle: 'Désactiver la sélection', danger: true,
    executer: (lignes) => Promise.all(lignes.map((l) => api.action(CHEMINS.produits, l.id, 'moderer', { decision: 'desactiver', motif: 'Action groupée' }))),
  }] : [];

  return (
    <Card>
      <EntetePage titre="Fiches produits" code="ADM-REF" sousTitre="Une fiche unique par produit ; les vendeurs y ajoutent leurs offres"
                  extra={ecriture && <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreation(true)}>Nouvelle fiche</Button>} />
      <ListeBackOffice identifiant="produits" chemin={CHEMINS.produits} colonnes={colonnes} filtres={filtres} version={version}
                       rechercheIndice="Titre, référence, SKU, EAN" onClicLigne={(l) => setOuvert(l.id)} actionsGroupees={actions} />
      <FicheProduit id={ouvert} onFermer={() => setOuvert(null)} onModifie={() => setVersion((x) => x + 1)} />
      <CreationFiche ouvert={creation} marques={marques} onFermer={() => setCreation(false)} onCree={(p) => { setVersion((x) => x + 1); setOuvert(p.id); }} />
    </Card>
  );
}

