import { Card, Tag } from 'antd';
import dayjs from 'dayjs';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { LISTES } from '../../api/ressources';
import EntetePage from '../../components/EntetePage';
import ListeBackOffice from '../../components/ListeBackOffice';
import TagStatut, { libelle } from '../../components/TagStatut';
import { dateHeure, fcfa } from '../../utils/format';
import { MOTIFS_RECLAMATION, optionsDe, STATUTS_RECLAMATION } from '../../utils/libelles';
import FicheReclamation from './FicheReclamation';

function Echeance({ valeur }) {
  if (!valeur) return '—';
  const depassee = dayjs(valeur).isBefore(dayjs());
  return depassee ? <Tag color="red">{dateHeure(valeur)}</Tag> : dateHeure(valeur);
}

const COLONNES = [
  { title: 'N°', dataIndex: 'numero', key: 'numero' },
  { title: 'Sous-commande', dataIndex: 'sous_commande_numero', key: 'sous_commande_numero' },
  { title: 'Motif', dataIndex: 'motif', key: 'motif', render: (v) => libelle(MOTIFS_RECLAMATION, v), exportValeur: (l) => libelle(MOTIFS_RECLAMATION, l.motif) },
  {
    title: 'Statut', dataIndex: 'statut', key: 'statut',
    render: (v) => <TagStatut valeur={v} dictionnaire={STATUTS_RECLAMATION} />, exportValeur: (l) => libelle(STATUTS_RECLAMATION, l.statut),
  },
  { title: 'Garantie', dataIndex: 'garantie', key: 'garantie', render: (v) => (v ? 'Oui' : 'Non') },
  { title: 'Échéance de réponse', dataIndex: 'echeance_reponse', key: 'echeance_reponse', render: (v) => <Echeance valeur={v} /> },
  { title: 'Décision', dataIndex: 'decision', key: 'decision' },
  { title: 'Remboursé', dataIndex: 'montant_rembourse', key: 'montant_rembourse', align: 'right', render: fcfa },
  { title: 'Ouverte le', dataIndex: 'cree_le', key: 'cree_le', render: dateHeure },
];

const FILTRES = [
  { nom: 'statut', libelle: 'Statut', options: optionsDe(STATUTS_RECLAMATION) },
  { nom: 'motif', libelle: 'Motif', options: optionsDe(MOTIFS_RECLAMATION) },
];

/** ADM-SAV-05/06 : réclamations et médiation. */
export default function ListeReclamations() {
  const [params] = useSearchParams();
  const [ouverte, setOuverte] = useState(null);
  const [version, setVersion] = useState(0);
  const initiaux = useMemo(
    () => Object.fromEntries([...params.entries()].filter(([k]) => FILTRES.some((f) => f.nom === k))),
    [params]
  );
  return (
    <Card>
      <EntetePage titre="Réclamations et litiges" code="ADM-SAV" sousTitre="Suivi des réclamations acheteurs et médiation RohStore" />
      <ListeBackOffice identifiant="reclamations" chemin={LISTES.reclamations} colonnes={COLONNES} filtres={FILTRES}
                       filtresInitiaux={initiaux} rechercheIndice="N° de réclamation ou de sous-commande"
                       onClicLigne={(l) => setOuverte(l.id)} version={version} />
      <FicheReclamation id={ouverte} onFermer={() => setOuverte(null)} onModifie={() => setVersion((x) => x + 1)} />
    </Card>
  );
}
