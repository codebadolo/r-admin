import { Card, Space, Table, Tag, Timeline, Typography } from 'antd';
import { useCallback, useEffect, useState } from 'react';
import { api, CHEMINS } from '../../api/ressources';
import { useAuth } from '../../auth/AuthContext';
import { peutModifier } from '../../auth/droits';
import BoutonsLigne from '../../components/BoutonsLigne';
import { Proprietes, TiroirFiche } from '../../components/Fiche';
import FormulaireModal from '../../components/FormulaireModal';
import TagStatut, { libelle } from '../../components/TagStatut';
import useAction from '../../hooks/useAction';
import { date, dateHeure, fcfa } from '../../utils/format';
import {
  ETATS_PRODUIT, MOYENS_PAIEMENT_COMMANDE, MOYENS_REMBOURSEMENT, optionsDe, STATUTS_PAIEMENT_COMMANDE,
  STATUTS_SOUS_COMMANDE, TRANSITIONS_SC,
} from '../../utils/libelles';

const FINAUX = ['cloturee', 'annulee', 'refusee', 'expiree', 'remboursee'];

function adresse(a) {
  if (!a) return '—';
  return [a.destinataire, a.telephone, [a.quartier, a.ville].filter(Boolean).join(', '), a.repere].filter(Boolean).join(' · ');
}

/** ADM-CDE-01..07 : détail d'une commande et interventions de l'opérateur (motif obligatoire, journalisées). */
export default function FicheCommande({ numero, onFermer, onModifie }) {
  const { utilisateur } = useAuth();
  const ecriture = peutModifier(utilisateur, 'commandes');
  const { executer } = useAction();
  const [cde, setCde] = useState(null);
  const [modale, setModale] = useState(null); // { type, sc }

  const charger = useCallback(() => { if (numero) api.lire(CHEMINS.commandes, numero).then(setCde); }, [numero]);
  useEffect(() => { setCde(null); charger(); }, [charger]);

  const agir = async (nom, donnees, succes) => {
    const r = await executer(() => api.action(CHEMINS.commandes, numero, nom, { sous_commande: modale.sc.id, ...donnees }), succes);
    if (r) { setCde(r); onModifie?.(); }
    return r;
  };

  const definitions = (sc) => ({
    annuler: {
      titre: `Annuler ${sc.numero}`, danger: true, champs: [{ nom: 'motif', libelle: 'Motif (ADM-CDE-03)', type: 'zone', requis: true }],
      valider: (d) => agir('annuler', d, 'Sous-commande annulée.'),
    },
    prolonger: {
      titre: `Prolonger un délai — ${sc.numero}`, champs: [
        { nom: 'heures', libelle: 'Prolongation (heures)', type: 'nombre', requis: true, min: 1, max: 240 },
        { nom: 'motif', libelle: 'Motif', type: 'zone', requis: true }],
      valider: (d) => agir('prolonger-delai', d, 'Délai prolongé.'),
    },
    rembourser: {
      titre: `Rembourser — ${sc.numero}`, danger: true, champs: [
        { nom: 'montant', libelle: `Montant (reste remboursable : ${fcfa(sc.total_ttc - sc.montant_rembourse)})`, type: 'fcfa', requis: true, min: 1,
          max: sc.total_ttc - sc.montant_rembourse },
        { nom: 'moyen', libelle: 'Moyen de remboursement', type: 'select', requis: true, options: optionsDe(MOYENS_REMBOURSEMENT) },
        { nom: 'numero', libelle: 'Numéro Mobile Money (si différent)', type: 'texte' },
        { nom: 'motif', libelle: 'Motif', type: 'zone', requis: true }],
      valider: (d) => agir('rembourser', d, 'Remboursement lancé.'),
    },
    forcer: {
      titre: `Changer le statut — ${sc.numero}`, champs: [
        { nom: 'statut', libelle: 'Nouveau statut (transitions du cycle de vie uniquement)', type: 'select', requis: true,
          options: (TRANSITIONS_SC[sc.statut] || []).map((s) => ({ value: s, label: libelle(STATUTS_SOUS_COMMANDE, s) })) },
        { nom: 'motif', libelle: 'Motif', type: 'zone', requis: true }],
      valider: (d) => agir('forcer-statut', d, 'Statut modifié.'),
    },
  });
  const m = modale && definitions(modale.sc)[modale.type];

  return (
    <TiroirFiche ouvert={Boolean(numero)} onFermer={onFermer} chargement={!cde} largeur={960}
                 titre={cde ? <Space>Commande {cde.numero}<Tag>{cde.statut_global}</Tag></Space> : 'Commande'}>
      {cde && (
        <>
          <Proprietes elements={[
            ['Passée par', cde.passee_par], ['Le', dateHeure(cde.cree_le)],
            ['Paiement', <TagStatut valeur={cde.statut_paiement} dictionnaire={STATUTS_PAIEMENT_COMMANDE} />],
            ['Moyen', libelle(MOYENS_PAIEMENT_COMMANDE, cde.moyen_paiement)], ['Payée le', dateHeure(cde.paye_le)],
            ['Référence client', cde.reference_client], ['Livraison', adresse(cde.adresse_livraison)],
            ['Facturation', cde.adresse_facturation?.raison_sociale || adresse(cde.adresse_facturation)],
            ['Total HT', fcfa(cde.total_ht)], ['TVA', fcfa(cde.total_tva)], ['Livraison', fcfa(cde.total_livraison)],
            ['Remises', fcfa(cde.total_remise)], ['Total TTC', <strong>{fcfa(cde.total_ttc)}</strong>],
          ]} />
          {cde.sous_commandes.map((sc) => (
            <Card key={sc.id} size="small" style={{ marginBottom: 16 }}
                  title={<Space wrap>{sc.numero}<Typography.Text type="secondary">{sc.vendeur?.nom}</Typography.Text>
                    <TagStatut valeur={sc.statut} dictionnaire={STATUTS_SOUS_COMMANDE} /></Space>}
                  extra={ecriture && !FINAUX.includes(sc.statut) && (
                    <BoutonsLigne actions={[
                      { libelle: 'Statut…', onClick: () => setModale({ type: 'forcer', sc }) },
                      ['payee', 'livree'].includes(sc.statut) && { libelle: 'Prolonger', onClick: () => setModale({ type: 'prolonger', sc }) },
                      sc.total_ttc > sc.montant_rembourse && { libelle: 'Rembourser', onClick: () => setModale({ type: 'rembourser', sc }) },
                      ['attente_paiement', 'payee', 'acceptee'].includes(sc.statut) && { libelle: 'Annuler', danger: true, onClick: () => setModale({ type: 'annuler', sc }) },
                    ]} />
                  )}>
              <Table size="small" rowKey="id" pagination={false} dataSource={sc.lignes}
                     columns={[
                       { title: 'Article', dataIndex: 'titre', ellipsis: true },
                       { title: 'Réf.', dataIndex: 'reference_fabricant' },
                       { title: 'État', dataIndex: 'etat', render: (e) => libelle(ETATS_PRODUIT, e) },
                       { title: 'Qté', dataIndex: 'quantite', align: 'right', render: (q, l) => (l.quantite_refusee ? `${q} (−${l.quantite_refusee})` : q) },
                       { title: 'PU HT', dataIndex: 'prix_unitaire_ht', align: 'right', render: fcfa },
                       { title: 'Total TTC', dataIndex: 'total_ttc', align: 'right', render: fcfa },
                     ]} />
              <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', marginTop: 12 }}>
                <Proprietes colonnes={2} elements={[
                  ['Livraison', `${sc.mode_livraison_nom || '—'} · ${fcfa(sc.frais_livraison_ttc)}`],
                  ['Prévue', sc.date_livraison_min ? `${date(sc.date_livraison_min)} → ${date(sc.date_livraison_max)}` : null],
                  ['Transporteur', [sc.transporteur_nom, sc.numero_suivi].filter(Boolean).join(' · ')],
                  ['Code de livraison', sc.code_livraison], ['Expédiée le', dateHeure(sc.expediee_le)], ['Livrée le', dateHeure(sc.livree_le)],
                  ['Clôture prévue', dateHeure(sc.cloture_prevue_le)], ['Total TTC', fcfa(sc.total_ttc)], ['Remboursé', fcfa(sc.montant_rembourse)],
                  sc.annulation_demandee && ['Annulation', <Tag color="orange">Demandée par l'acheteur</Tag>],
                ]} />
                <div style={{ minWidth: 260 }}>
                  <Typography.Text strong>Historique</Typography.Text>
                  <Timeline style={{ marginTop: 8 }} items={(sc.historique || []).map((h) => ({
                    children: <>{libelle(STATUTS_SOUS_COMMANDE, h.vers)} <Typography.Text type="secondary">— {dateHeure(h.date)}</Typography.Text>
                      {h.motif && <div style={{ fontSize: 12 }}>{h.motif}</div>}</>,
                  }))} />
                </div>
              </div>
            </Card>
          ))}
        </>
      )}
      {m && <FormulaireModal ouvert titre={m.titre} champs={m.champs} danger={m.danger} onValider={m.valider}
                             onFermer={() => setModale(null)} texteValider="Confirmer" />}
    </TiroirFiche>
  );
}
