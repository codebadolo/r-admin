import { Card } from 'antd';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { LISTES } from '../../api/ressources';
import EntetePage from '../../components/EntetePage';
import ListeBackOffice from '../../components/ListeBackOffice';
import TagStatut, { libelle } from '../../components/TagStatut';
import { date, nombre } from '../../utils/format';
import { optionsDe, STATUTS_CANDIDATURE, STATUTS_VENDEUR } from '../../utils/libelles';
import FicheVendeur from './FicheVendeur';

const COLONNES = [
  { title: 'Boutique', dataIndex: 'nom_commercial', key: 'nom_commercial' },
  { title: 'Raison sociale', dataIndex: 'raison_sociale', key: 'raison_sociale' },
  { title: 'RCCM', dataIndex: 'rccm', key: 'rccm' },
  { title: 'IFU', dataIndex: 'ifu', key: 'ifu' },
  {
    title: 'Statut', dataIndex: 'statut', key: 'statut',
    render: (v) => <TagStatut valeur={v} dictionnaire={STATUTS_VENDEUR} />, exportValeur: (l) => libelle(STATUTS_VENDEUR, l.statut),
  },
  {
    title: 'Candidature', dataIndex: ['candidature', 'statut'], key: 'candidature',
    render: (v) => <TagStatut valeur={v} dictionnaire={STATUTS_CANDIDATURE} />,
    exportValeur: (l) => libelle(STATUTS_CANDIDATURE, l.candidature?.statut),
  },
  {
    title: 'Dossier envoyé le', dataIndex: ['candidature', 'envoyee_le'], key: 'envoyee_le', tri: 'candidature__envoyee_le',
    render: date,
  },
  { title: 'Ventes', dataIndex: 'nb_ventes', key: 'nb_ventes', tri: 'nb_ventes', align: 'right', render: nombre },
  { title: 'Note', dataIndex: 'note_moyenne', key: 'note_moyenne', align: 'right', render: (v) => (v ? `${v} / 5` : '—') },
  { title: 'Inscrit le', dataIndex: 'cree_le', key: 'cree_le', tri: 'cree_le', render: date },
];

const FILTRES = [
  { nom: 'statut', libelle: 'Statut du vendeur', options: optionsDe(STATUTS_VENDEUR) },
  { nom: 'candidature__statut', libelle: 'Statut de la candidature', options: optionsDe(STATUTS_CANDIDATURE) },
];

/** ADM-VEN : liste des vendeurs et file des candidatures. */
export default function ListeVendeurs() {
  const [params] = useSearchParams();
  const file = params.get('file');
  const [ouvert, setOuvert] = useState(() => (params.get('id') ? Number(params.get('id')) : null));
  const [version, setVersion] = useState(0);
  const initiaux = useMemo(() => {
    if (file === 'candidatures') return { candidature__statut: 'envoyee' };
    return Object.fromEntries([...params.entries()].filter(([k]) => FILTRES.some((f) => f.nom === k)));
  }, [file, params]);

  return (
    <Card>
      <EntetePage titre={file === 'candidatures' ? 'Candidatures à examiner' : 'Vendeurs'} code="ADM-VEN"
                  sousTitre="Dossiers, statuts et qualité des vendeurs de la marketplace" />
      <ListeBackOffice identifiant="vendeurs" chemin={LISTES.vendeurs} colonnes={COLONNES} filtres={FILTRES}
                       filtresInitiaux={initiaux} rechercheIndice="Boutique, raison sociale, RCCM, IFU"
                       onClicLigne={(l) => setOuvert(l.id)} version={version} />
      <FicheVendeur id={ouvert} onFermer={() => setOuvert(null)} onModifie={() => setVersion((x) => x + 1)} />
    </Card>
  );
}
