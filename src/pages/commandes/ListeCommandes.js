import { Card, Space, Table } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { listeAlertesCommandes, LISTES } from '../../api/ressources';
import EntetePage from '../../components/EntetePage';
import ListeBackOffice from '../../components/ListeBackOffice';
import TagStatut, { libelle } from '../../components/TagStatut';
import { date, dateHeure, fcfa } from '../../utils/format';
import {
  MOYENS_PAIEMENT_COMMANDE, optionsDe, STATUTS_PAIEMENT_COMMANDE, STATUTS_SOUS_COMMANDE,
} from '../../utils/libelles';
import FicheCommande from './FicheCommande';

const COLONNES = [
  { title: 'N° commande', dataIndex: 'numero', key: 'numero' },
  { title: 'Date', dataIndex: 'cree_le', key: 'cree_le', tri: 'cree_le', render: dateHeure },
  { title: 'Acheteur', dataIndex: 'passee_par', key: 'passee_par' },
  { title: 'Ville', dataIndex: ['adresse_livraison', 'ville'], key: 'ville' },
  { title: 'Statut', dataIndex: 'statut_global', key: 'statut_global' },
  {
    title: 'Paiement', dataIndex: 'statut_paiement', key: 'statut_paiement',
    render: (v) => <TagStatut valeur={v} dictionnaire={STATUTS_PAIEMENT_COMMANDE} />,
    exportValeur: (l) => libelle(STATUTS_PAIEMENT_COMMANDE, l.statut_paiement),
  },
  {
    title: 'Moyen', dataIndex: 'moyen_paiement', key: 'moyen_paiement',
    render: (v) => libelle(MOYENS_PAIEMENT_COMMANDE, v), exportValeur: (l) => libelle(MOYENS_PAIEMENT_COMMANDE, l.moyen_paiement),
  },
  {
    title: 'Vendeurs', key: 'nb_vendeurs', align: 'right',
    render: (_, l) => l.sous_commandes?.length ?? '—', exportValeur: (l) => l.sous_commandes?.length,
  },
  { title: 'Total TTC', dataIndex: 'total_ttc', key: 'total_ttc', tri: 'total_ttc', align: 'right', render: fcfa },
];

const FILTRES = [
  { nom: 'statut_paiement', libelle: 'Statut de paiement', options: optionsDe(STATUTS_PAIEMENT_COMMANDE) },
  { nom: 'moyen_paiement', libelle: 'Moyen de paiement', options: optionsDe(MOYENS_PAIEMENT_COMMANDE) },
  { nom: 'sous_commandes__statut', libelle: 'Statut de sous-commande', options: optionsDe(STATUTS_SOUS_COMMANDE) },
];

const FILES = {
  acceptation_proche: {
    titre: "Sous-commandes non acceptées proches de l'échéance",
    colonnes: [
      { title: 'Sous-commande', dataIndex: 'numero' },
      { title: 'Vendeur', dataIndex: 'vendeur__nom_commercial' },
      { title: "Échéance d'acceptation", dataIndex: 'echeance_acceptation', render: dateHeure },
    ],
  },
  retard_expedition: {
    titre: "Sous-commandes en retard d'expédition",
    colonnes: [
      { title: 'Sous-commande', dataIndex: 'numero' },
      { title: 'Vendeur', dataIndex: 'vendeur__nom_commercial' },
      { title: 'Expédition promise le', dataIndex: 'date_expedition_promise', render: date },
    ],
  },
};

/** ADM-CDE-07 : sous-commandes à surveiller (lien depuis la file d'actions). */
function FileSurveillance({ file, onOuvrir }) {
  const [donnees, setDonnees] = useState(null);
  useEffect(() => { listeAlertesCommandes().then(setDonnees).catch(() => setDonnees({})); }, []);
  const config = FILES[file];
  return (
    <Card size="small" title={config.titre}>
      <Table size="small" rowKey="numero" loading={!donnees} dataSource={donnees?.[file] || []}
             columns={config.colonnes} pagination={{ pageSize: 10 }} locale={{ emptyText: 'Rien à signaler' }}
             onRow={(l) => ({ onClick: () => onOuvrir(l.numero.replace(/-[^-]+$/, '')), style: { cursor: 'pointer' } })} />
    </Card>
  );
}

/** ADM-CDE : supervision des commandes. */
export default function ListeCommandes() {
  const [params] = useSearchParams();
  const file = params.get('file');
  const [ouverte, setOuverte] = useState(null);
  const [version, setVersion] = useState(0);
  const initiaux = useMemo(
    () => Object.fromEntries([...params.entries()].filter(([k]) => FILTRES.some((f) => f.nom === k))),
    [params]
  );
  return (
    <Space direction="vertical" size={16} style={{ width: '100%' }}>
      {FILES[file] && <FileSurveillance file={file} onOuvrir={setOuverte} />}
      <Card>
        <EntetePage titre="Commandes" code="ADM-CDE" sousTitre="Toutes les commandes, tous vendeurs" />
        <ListeBackOffice identifiant="commandes" chemin={LISTES.commandes} colonnes={COLONNES} filtres={FILTRES}
                         filtresInitiaux={initiaux} rowKey="numero" rechercheIndice="N° de commande, e-mail, téléphone"
                         onClicLigne={(l) => setOuverte(l.numero)} version={version}
                         parametresFixes={params.get('numero') ? { search: params.get('numero') } : undefined} />
        <FicheCommande numero={ouverte} onFermer={() => setOuverte(null)} onModifie={() => setVersion((x) => x + 1)} />
      </Card>
    </Space>
  );
}
