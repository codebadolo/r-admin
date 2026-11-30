import { Card } from 'antd';
import { useState } from 'react';
import { CHEMINS } from '../../api/ressources';
import { useAuth } from '../../auth/AuthContext';
import { peutModifier } from '../../auth/droits';
import BoutonsLigne from '../../components/BoutonsLigne';
import EntetePage from '../../components/EntetePage';
import ListeBackOffice from '../../components/ListeBackOffice';
import { libelleOption } from '../../hooks/useOptions';
import { dateHeure } from '../../utils/format';
import { FicheProduit, ModerationFiche, useReferentielCatalogue } from '../catalogue/ListeProduits';

/** ADM-MOD-02 : fiches créées par les vendeurs, en attente de validation. */
export default function ModerationFiches() {
  const { utilisateur } = useAuth();
  const ecriture = peutModifier(utilisateur, 'moderation');
  const { categories, marques } = useReferentielCatalogue();
  const [ouvert, setOuvert] = useState(null);
  const [decision, setDecision] = useState(null);
  const [version, setVersion] = useState(0);
  const fin = () => setVersion((x) => x + 1);

  const colonnes = [
    { title: 'Titre proposé', dataIndex: 'titre', key: 'titre' },
    { title: 'Réf. fabricant', dataIndex: 'reference_fabricant', key: 'reference_fabricant' },
    { title: 'Marque', dataIndex: 'marque', key: 'marque', render: (v) => libelleOption(marques, v) },
    { title: 'Catégorie', dataIndex: 'categorie', key: 'categorie', render: (v) => libelleOption(categories, v) },
    { title: 'Proposée le', dataIndex: 'cree_le', key: 'cree_le', tri: 'cree_le', render: dateHeure },
    ecriture && { title: '', key: 'a', render: (_, p) => (
      <BoutonsLigne actions={[
        { libelle: 'Valider', primaire: true, onClick: () => setDecision({ p, d: 'valider' }) },
        { libelle: 'Refuser', danger: true, onClick: () => setDecision({ p, d: 'refuser' }) },
      ]} />) },
  ].filter(Boolean);

  return (
    <Card>
      <EntetePage titre="Fiches à modérer" code="ADM-MOD-02"
                  sousTitre="Vérifier titre, référence, catégorie, doublons et caractéristiques avant publication" />
      <ListeBackOffice identifiant="moderation-fiches" chemin={CHEMINS.produits} parametresFixes={{ statut: 'moderation' }}
                       colonnes={colonnes} version={version} onClicLigne={(l) => setOuvert(l.id)} />
      <FicheProduit id={ouvert} onFermer={() => setOuvert(null)} onModifie={fin} />
      <ModerationFiche produit={decision?.p} decision={decision?.d} onFermer={() => setDecision(null)} onFait={fin} />
    </Card>
  );
}
