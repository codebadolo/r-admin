import { Card, Space, Table, Typography } from 'antd';
import { useState } from 'react';
import { CHEMINS } from '../../api/ressources';
import EntetePage from '../../components/EntetePage';
import { Proprietes, TiroirFiche } from '../../components/Fiche';
import ListeBackOffice from '../../components/ListeBackOffice';
import TagStatut, { libelle } from '../../components/TagStatut';
import useOptions from '../../hooks/useOptions';
import { dateHeure, fcfa } from '../../utils/format';
import { CERTIFICATIONS, optionsDe, TYPES_FACTURE } from '../../utils/libelles';

function FicheFacture({ facture, onFermer }) {
  const f = facture;
  return (
    <TiroirFiche ouvert={Boolean(f)} onFermer={onFermer} largeur={760}
                 titre={f && <Space>{libelle(TYPES_FACTURE, f.type)} {f.numero}<TagStatut valeur={f.certification} dictionnaire={CERTIFICATIONS} /></Space>}>
      {f && (
        <>
          <Proprietes elements={[
            ['Émetteur', f.emetteur_nom], ['RCCM / IFU', [f.emetteur?.rccm, f.emetteur?.ifu].filter(Boolean).join(' · ')],
            ['Destinataire', f.destinataire_nom], ['Émise le', dateHeure(f.emise_le)], ['Sous-commande', f.sous_commande_numero],
            ['Facture d\'origine', f.facture_origine_numero], ['Moyen de paiement', f.moyen_paiement], ['Référence client', f.reference_client],
            ['Identifiant FEC', f.identifiant_fec],
          ]} />
          <Table size="small" rowKey={(l, i) => i} pagination={false} dataSource={f.lignes || []}
                 columns={[
                   { title: 'Désignation', dataIndex: 'designation', render: (d, l) => d || l.titre },
                   { title: 'Qté', dataIndex: 'quantite', align: 'right' },
                   { title: 'PU HT', dataIndex: 'prix_unitaire_ht', align: 'right', render: fcfa },
                   { title: 'TVA', dataIndex: 'taux_tva', align: 'right', render: (t) => (t !== undefined ? `${parseFloat(t)} %` : '—') },
                   { title: 'Total HT', dataIndex: 'total_ht', align: 'right', render: fcfa },
                   { title: 'Total TTC', key: 'ttc', align: 'right', render: (_, l) => fcfa(l.total_ttc ?? (l.total_ht || 0) + (l.total_tva || 0)) },
                 ]} />
          <div style={{ textAlign: 'right', marginTop: 12 }}>
            <div>Total HT : {fcfa(f.total_ht)}</div><div>TVA : {fcfa(f.total_tva)}</div>
            <Typography.Title level={4} style={{ margin: 0 }}>Total TTC : {fcfa(f.total_ttc)}</Typography.Title>
          </div>
        </>
      )}
    </TiroirFiche>
  );
}

/** ADM-FAC-01..03 : registre des factures et avoirs (non modifiables ; numérotation continue par émetteur). */
export default function Factures() {
  const vendeurs = useOptions(CHEMINS.vendeurs, 'nom_commercial');
  const [ouverte, setOuverte] = useState(null);
  const colonnes = [
    { title: 'N°', dataIndex: 'numero', key: 'numero' },
    { title: 'Type', dataIndex: 'type', key: 'type', render: (t) => <TagStatut valeur={t} dictionnaire={TYPES_FACTURE} />, exportValeur: (l) => libelle(TYPES_FACTURE, l.type) },
    { title: 'Émetteur', dataIndex: 'emetteur_nom', key: 'emetteur_nom' },
    { title: 'Destinataire', dataIndex: 'destinataire_nom', key: 'destinataire_nom' },
    { title: 'Sous-commande', dataIndex: 'sous_commande_numero', key: 'sous_commande_numero' },
    { title: 'HT', dataIndex: 'total_ht', key: 'total_ht', align: 'right', render: fcfa },
    { title: 'TVA', dataIndex: 'total_tva', key: 'total_tva', align: 'right', render: fcfa },
    { title: 'TTC', dataIndex: 'total_ttc', key: 'total_ttc', tri: 'total_ttc', align: 'right', render: fcfa },
    { title: 'Émise le', dataIndex: 'emise_le', key: 'emise_le', tri: 'emise_le', render: dateHeure },
    { title: 'Certification FEC', dataIndex: 'certification', key: 'certification', render: (c) => <TagStatut valeur={c} dictionnaire={CERTIFICATIONS} />, exportValeur: (l) => libelle(CERTIFICATIONS, l.certification) },
  ];
  return (
    <Card>
      <EntetePage titre="Factures" code="ADM-FAC" sousTitre="Factures émises au nom des vendeurs et avoirs ; certification FEC (DGI) à brancher" />
      <ListeBackOffice identifiant="factures" chemin={CHEMINS.factures} colonnes={colonnes} rechercheIndice="N° de facture, sous-commande, référence client"
                       onClicLigne={setOuverte}
                       filtres={[{ nom: 'type', libelle: 'Type', options: optionsDe(TYPES_FACTURE) },
                         { nom: 'certification', libelle: 'Certification', options: optionsDe(CERTIFICATIONS) },
                         { nom: 'emetteur_vendeur', libelle: 'Vendeur émetteur', options: vendeurs }]} />
      <FicheFacture facture={ouverte} onFermer={() => setOuverte(null)} />
    </Card>
  );
}
