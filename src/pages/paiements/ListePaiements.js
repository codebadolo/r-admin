import { PlusOutlined } from '@ant-design/icons';
import { Button, Card } from 'antd';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api, CHEMINS, LISTES } from '../../api/ressources';
import { useAuth } from '../../auth/AuthContext';
import { peutModifier } from '../../auth/droits';
import FormulaireModal from '../../components/FormulaireModal';
import useAction from '../../hooks/useAction';
import useOptions from '../../hooks/useOptions';
import EntetePage from '../../components/EntetePage';
import ListeBackOffice from '../../components/ListeBackOffice';
import TagStatut, { libelle } from '../../components/TagStatut';
import { dateHeure, fcfa } from '../../utils/format';
import { MOYENS_PAIEMENT, OPERATEURS_MOBILE, optionsDe, STATUTS_PAIEMENT } from '../../utils/libelles';

const COLONNES = [
  { title: 'Référence', dataIndex: 'reference_interne', key: 'reference_interne' },
  { title: 'Commande', dataIndex: 'commande', key: 'commande' },
  { title: 'Moyen', dataIndex: 'moyen', key: 'moyen', render: (v) => libelle(MOYENS_PAIEMENT, v), exportValeur: (l) => libelle(MOYENS_PAIEMENT, l.moyen) },
  { title: 'Opérateur', dataIndex: 'operateur', key: 'operateur', render: (v) => (v ? libelle(OPERATEURS_MOBILE, v) : '—') },
  { title: 'Montant', dataIndex: 'montant', key: 'montant', align: 'right', render: fcfa },
  { title: 'Frais passerelle', dataIndex: 'frais_passerelle', key: 'frais_passerelle', align: 'right', render: fcfa },
  {
    title: 'Statut', dataIndex: 'statut', key: 'statut',
    render: (v) => <TagStatut valeur={v} dictionnaire={STATUTS_PAIEMENT} />, exportValeur: (l) => libelle(STATUTS_PAIEMENT, l.statut),
  },
  { title: 'Réf. transaction', dataIndex: 'reference_transaction', key: 'reference_transaction' },
  { title: 'Réf. virement', dataIndex: 'reference_virement', key: 'reference_virement' },
  { title: "Motif d'échec", dataIndex: 'motif_echec', key: 'motif_echec' },
  { title: 'Initié le', dataIndex: 'cree_le', key: 'cree_le', render: dateHeure },
  { title: 'Confirmé le', dataIndex: 'confirme_le', key: 'confirme_le', render: dateHeure },
];

const FILTRES = [
  { nom: 'statut', libelle: 'Statut', options: optionsDe(STATUTS_PAIEMENT) },
  { nom: 'moyen', libelle: 'Moyen', options: optionsDe(MOYENS_PAIEMENT) },
  { nom: 'operateur', libelle: 'Opérateur', options: optionsDe(OPERATEURS_MOBILE) },
];

/** ADM-FIN-01/03 : encaissements. */
export default function ListePaiements() {
  const [params] = useSearchParams();
  const file = params.get('file');
  const { utilisateur } = useAuth();
  const { executer } = useAction();
  const [saisie, setSaisie] = useState(false);
  const controleurs = useOptions(CHEMINS.personnel, (u) => `${u.prenom} ${u.nom} (${u.email})`, 'id', {})
    .filter((o) => o.value !== utilisateur?.id);
  const [version, setVersion] = useState(0);
  const initiaux = useMemo(() => {
    if (file === 'a_rapprocher') return { moyen: 'virement', statut: 'en_attente' };
    return Object.fromEntries([...params.entries()].filter(([k]) => FILTRES.some((f) => f.nom === k)));
  }, [file, params]);
  return (
    <Card>
      <EntetePage titre={file === 'a_rapprocher' ? 'Paiements à rapprocher' : 'Paiements'} code="ADM-FIN"
                  sousTitre="Mobile Money, carte, virement et paiement à la livraison"
                  extra={peutModifier(utilisateur, 'paiements') && (
                    <Button type="primary" icon={<PlusOutlined />} onClick={() => setSaisie(true)}>Enregistrer un virement / dépôt</Button>
                  )} />
      <ListeBackOffice identifiant="paiements" chemin={LISTES.paiements} colonnes={COLONNES} filtres={FILTRES}
                       filtresInitiaux={initiaux} rechercheIndice="N° de commande, réf. transaction ou virement" version={version} />
      <FormulaireModal ouvert={saisie} titre="Paiement reçu hors ligne (ADM-FIN-03)" texteValider="Enregistrer"
                       champs={[
                         { nom: 'commande', libelle: 'N° de commande', requis: true, aide: 'Ex. RS2611-000123' },
                         { nom: 'montant', libelle: 'Montant reçu', type: 'fcfa', requis: true },
                         { nom: 'reference', libelle: 'Référence du virement / bordereau', requis: true },
                         { nom: 'banque', libelle: 'Banque' },
                         { nom: 'controle_par', libelle: 'Contrôlé par (obligatoire au-delà du seuil de double validation)', type: 'select', options: controleurs },
                       ]}
                       onFermer={() => setSaisie(false)}
                       onValider={async (v) => {
                         const r = await executer(() => api.action(CHEMINS.paiements, null, 'hors-ligne', v), 'Paiement enregistré : la commande est payée.');
                         if (r) setVersion((x) => x + 1);
                         return r;
                       }} />
    </Card>
  );
}
