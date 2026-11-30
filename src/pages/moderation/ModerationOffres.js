import { Card, Typography } from 'antd';
import { useState } from 'react';
import { api, CHEMINS } from '../../api/ressources';
import { useAuth } from '../../auth/AuthContext';
import { peutModifier } from '../../auth/droits';
import BoutonsLigne from '../../components/BoutonsLigne';
import EntetePage from '../../components/EntetePage';
import FormulaireModal from '../../components/FormulaireModal';
import ListeBackOffice from '../../components/ListeBackOffice';
import TagStatut, { libelle } from '../../components/TagStatut';
import useAction from '../../hooks/useAction';
import { dateHeure, fcfa } from '../../utils/format';
import { ETATS_PRODUIT, optionsDe, STATUTS_OFFRE } from '../../utils/libelles';

/** ADM-MOD-03/04 : offres retenues (prix anormal, règles de publication) et masquage d'offres. */
export default function ModerationOffres() {
  const { utilisateur } = useAuth();
  const ecriture = peutModifier(utilisateur, 'moderation');
  const { executer } = useAction();
  const [decision, setDecision] = useState(null);
  const [version, setVersion] = useState(0);

  const moderer = async (offre, d, motif = '') => {
    const r = await executer(() => api.action(CHEMINS.offres, offre.id, 'moderer', { decision: d, motif }), 'Décision enregistrée.');
    if (r) setVersion((x) => x + 1);
    return r;
  };

  const colonnes = [
    { title: 'Produit', dataIndex: 'produit_titre', key: 'produit_titre' },
    { title: 'Vendeur', dataIndex: 'vendeur_nom', key: 'vendeur_nom' },
    { title: 'État', dataIndex: 'etat', key: 'etat', render: (e) => libelle(ETATS_PRODUIT, e) },
    { title: 'Prix HT', dataIndex: 'prix_ht', key: 'prix_ht', align: 'right', render: fcfa },
    { title: 'Prix TTC', dataIndex: 'prix_ttc', key: 'prix_ttc', align: 'right', render: fcfa },
    { title: 'Statut', dataIndex: 'statut', key: 'statut', render: (s) => <TagStatut valeur={s} dictionnaire={STATUTS_OFFRE} /> },
    { title: 'Motif de retenue', dataIndex: 'motif_retenue', key: 'motif_retenue', render: (m) => (m ? <Typography.Text type="warning">{m}</Typography.Text> : '—') },
    { title: 'Modifiée le', dataIndex: 'modifie_le', key: 'modifie_le', render: dateHeure },
    ecriture && { title: '', key: 'a', render: (_, o) => (
      <BoutonsLigne actions={[
        o.statut !== 'active' && { libelle: 'Valider', primaire: true, onClick: () => moderer(o, 'valider') },
        o.statut === 'en_attente' && { libelle: 'Refuser', danger: true, onClick: () => setDecision({ o, d: 'refuser' }) },
        o.statut === 'active' && { libelle: 'Masquer', danger: true, onClick: () => setDecision({ o, d: 'masquer' }) },
      ]} />) },
  ].filter(Boolean);

  return (
    <Card>
      <EntetePage titre="Offres à modérer" code="ADM-MOD-03" sousTitre="Offres retenues automatiquement et contrôle des offres publiées" />
      <ListeBackOffice identifiant="moderation-offres" chemin={CHEMINS.offres} colonnes={colonnes} version={version}
                       filtresInitiaux={{ statut: 'en_attente' }} rechercheIndice="Produit, vendeur, référence vendeur"
                       filtres={[{ nom: 'statut', libelle: 'Statut', options: optionsDe(STATUTS_OFFRE) }]} />
      <FormulaireModal ouvert={Boolean(decision)} danger texteValider="Confirmer"
                       titre={decision ? `${decision.d === 'refuser' ? 'Refuser' : 'Masquer'} l'offre — ${decision.o.produit_titre}` : ''}
                       champs={[{ nom: 'motif', libelle: 'Motif (communiqué au vendeur)', type: 'zone', requis: true }]}
                       onFermer={() => setDecision(null)} onValider={(v) => moderer(decision.o, decision.d, v.motif)} />
    </Card>
  );
}
