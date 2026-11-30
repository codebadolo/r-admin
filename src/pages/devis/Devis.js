import { Button, Card, InputNumber, Space, Table, Typography } from 'antd';
import { useCallback, useEffect, useState } from 'react';
import { api, CHEMINS } from '../../api/ressources';
import { useAuth } from '../../auth/AuthContext';
import { peutModifier } from '../../auth/droits';
import EntetePage from '../../components/EntetePage';
import { Proprietes, TiroirFiche } from '../../components/Fiche';
import FormulaireModal from '../../components/FormulaireModal';
import ListeBackOffice from '../../components/ListeBackOffice';
import TagStatut, { libelle } from '../../components/TagStatut';
import useAction from '../../hooks/useAction';
import { date, dateHeure, fcfa } from '../../utils/format';
import { optionsDe, STATUTS_DEVIS } from '../../utils/libelles';

const MODIFIABLES = ['a_repondre', 'modification_demandee'];

function FicheDevis({ id, onFermer, onModifie }) {
  const { utilisateur } = useAuth();
  const { executer } = useAction();
  const [d, setD] = useState(null);
  const [lignes, setLignes] = useState([]);
  const [conditions, setConditions] = useState(false);
  const charger = useCallback(() => { if (id) api.lire(CHEMINS.devis, id).then((x) => { setD(x); setLignes(x.lignes); }); }, [id]);
  useEffect(() => { setD(null); charger(); }, [charger]);

  const ecriture = peutModifier(utilisateur, 'devis') && d && !d.vendeur && MODIFIABLES.includes(d.statut);
  const maj = (i, champ, v) => setLignes((ls) => ls.map((l, j) => (j === i ? { ...l, [champ]: v } : l)));
  const enregistrer = async () => {
    const r = await executer(() => api.action(CHEMINS.devis, id, 'lignes', {
      lignes: lignes.map(({ id: lid, prix_unitaire_ht, remise_pct, quantite, delai_jours, declinee }) => ({ id: lid, prix_unitaire_ht, remise_pct, quantite, delai_jours, declinee })),
    }), 'Lignes enregistrées.');
    if (r) { setD(r); setLignes(r.lignes); }
    return r;
  };
  const envoyer = async () => {
    if (!(await enregistrer())) return;
    const r = await executer(() => api.action(CHEMINS.devis, id, 'envoyer'), 'Devis envoyé au client.');
    if (r) { setD(r); onModifie(); }
  };

  return (
    <TiroirFiche ouvert={Boolean(id)} onFermer={onFermer} chargement={!d} largeur={980}
                 titre={d && <Space>Devis #{d.id} (v{d.version})<TagStatut valeur={d.statut} dictionnaire={STATUTS_DEVIS} /></Space>}
                 extra={ecriture && <Space><Button onClick={() => setConditions(true)}>Conditions</Button>
                   <Button onClick={enregistrer}>Enregistrer</Button><Button type="primary" onClick={envoyer}>Envoyer au client</Button></Space>}>
      {d && (
        <>
          <Proprietes elements={[
            ['Rédigé par', d.vendeur_nom || 'Équipe commerciale RohStore'], ['Échéance de réponse', dateHeure(d.echeance_reponse)],
            ['Valide jusqu\'au', date(d.valide_jusqu_au)], ['Frais de livraison', fcfa(d.frais_livraison_ttc)],
            ['Conditions de paiement', d.conditions_paiement], ['Message', d.message],
            d.demande_modification && ['Modification demandée', <Typography.Text type="warning">{d.demande_modification}</Typography.Text>],
          ]} />
          <Table size="small" rowKey="id" pagination={false} dataSource={lignes}
                 columns={[
                   { title: 'Désignation', dataIndex: 'designation' },
                   { title: 'Qté', dataIndex: 'quantite', width: 90, render: (v, l, i) => (ecriture ? <InputNumber size="small" min={1} value={v} onChange={(x) => maj(i, 'quantite', x)} /> : v) },
                   { title: 'Prix public HT', dataIndex: 'prix_public_ht', align: 'right', render: fcfa },
                   { title: 'Prix HT proposé', dataIndex: 'prix_unitaire_ht', width: 150, render: (v, l, i) => (ecriture
                     ? <InputNumber size="small" min={0} step={500} value={v} style={{ width: 130 }} onChange={(x) => maj(i, 'prix_unitaire_ht', x)} /> : fcfa(v)) },
                   { title: 'Remise %', dataIndex: 'remise_pct', width: 100, render: (v, l, i) => (ecriture
                     ? <InputNumber size="small" min={0} max={100} value={parseFloat(v)} onChange={(x) => maj(i, 'remise_pct', x)} /> : `${parseFloat(v)} %`) },
                   { title: 'Délai (j)', dataIndex: 'delai_jours', width: 90, render: (v, l, i) => (ecriture ? <InputNumber size="small" min={0} value={v} onChange={(x) => maj(i, 'delai_jours', x)} /> : v ?? '—') },
                   { title: 'Net HT', dataIndex: 'prix_net_ht', align: 'right', render: fcfa },
                 ]} />
          <div style={{ textAlign: 'right', marginTop: 12 }}>
            <div>Total HT : {fcfa(d.totaux?.ht)}</div>
            <Typography.Title level={4} style={{ margin: 0 }}>Total TTC : {fcfa(d.totaux?.ttc)}</Typography.Title>
          </div>
        </>
      )}
      <FormulaireModal ouvert={conditions} titre="Conditions du devis" valeursInitiales={d} onFermer={() => setConditions(false)}
                       champs={[{ nom: 'frais_livraison_ttc', libelle: 'Frais de livraison TTC', type: 'fcfa' },
                         { nom: 'valide_jusqu_au', libelle: "Valide jusqu'au", type: 'date' },
                         { nom: 'conditions_paiement', libelle: 'Conditions de paiement', type: 'zone' },
                         { nom: 'message', libelle: 'Message au client', type: 'zone' }]}
                       onValider={async (v) => { const r = await executer(() => api.modifier(CHEMINS.devis, id, v), 'Conditions enregistrées.'); if (r) setD(r); return r; }} />
    </TiroirFiche>
  );
}

/** ADM-DEV-01..06 : demandes de devis multi-vendeurs confiées à l'équipe commerciale. */
export default function Devis() {
  const [ouvert, setOuvert] = useState(null);
  const [version, setVersion] = useState(0);
  const colonnes = [
    { title: 'Devis', dataIndex: 'id', key: 'id', render: (v, l) => `#${v} · v${l.version}` },
    { title: 'Demande', dataIndex: 'demande', key: 'demande', render: (v) => `#${v}` },
    { title: 'Rédacteur', dataIndex: 'vendeur_nom', key: 'vendeur_nom', render: (v) => v || 'Équipe RohStore' },
    { title: 'Statut', dataIndex: 'statut', key: 'statut', render: (s) => <TagStatut valeur={s} dictionnaire={STATUTS_DEVIS} />, exportValeur: (l) => libelle(STATUTS_DEVIS, l.statut) },
    { title: 'Lignes', dataIndex: 'lignes', key: 'lignes', render: (l) => l?.length || 0, exportValeur: (l) => l.lignes?.length },
    { title: 'Total TTC', key: 'ttc', align: 'right', render: (_, l) => fcfa(l.totaux?.ttc), exportValeur: (l) => l.totaux?.ttc },
    { title: 'Échéance', dataIndex: 'echeance_reponse', key: 'echeance_reponse', render: dateHeure },
  ];
  return (
    <Card>
      <EntetePage titre="Devis — équipe commerciale" code="ADM-DEV" sousTitre="Demandes multi-vendeurs ou avec lignes libres confiées à RohStore" />
      <ListeBackOffice identifiant="devis" chemin={CHEMINS.devis} colonnes={colonnes} version={version} onClicLigne={(l) => setOuvert(l.id)}
                       filtres={[{ nom: 'statut', libelle: 'Statut', options: optionsDe(STATUTS_DEVIS) }]} />
      <FicheDevis id={ouvert} onFermer={() => setOuvert(null)} onModifie={() => setVersion((x) => x + 1)} />
    </Card>
  );
}
