import { PlusOutlined } from '@ant-design/icons';
import { Button, Card, Tabs } from 'antd';
import { useState } from 'react';
import { api, CHEMINS } from '../../api/ressources';
import { useAuth } from '../../auth/AuthContext';
import { peutModifier } from '../../auth/droits';
import BoutonsLigne from '../../components/BoutonsLigne';
import EntetePage from '../../components/EntetePage';
import FormulaireModal from '../../components/FormulaireModal';
import ListeBackOffice from '../../components/ListeBackOffice';
import useAction from '../../hooks/useAction';
import { dateHeure } from '../../utils/format';

const LISTES = {
  synonymes: { chemin: CHEMINS.synonymes, libelle: 'Synonymes', colonnes: [{ title: 'Termes équivalents', dataIndex: 'termes', key: 'termes' }],
    champs: [{ nom: 'termes', libelle: 'Termes équivalents (séparés par des virgules)', requis: true, aide: 'Ex. onduleur, UPS, inverseur' }] },
  redirections: { chemin: CHEMINS.redirections, libelle: 'Redirections',
    colonnes: [{ title: 'Mot-clé', dataIndex: 'mot_cle', key: 'mot_cle' }, { title: 'Page de destination', dataIndex: 'url', key: 'url' }],
    champs: [{ nom: 'mot_cle', libelle: 'Mot-clé', requis: true }, { nom: 'url', libelle: 'URL de destination', requis: true, aide: 'Ex. /c/onduleurs' }] },
  termes: { chemin: CHEMINS.termesInterdits, libelle: 'Termes interdits', colonnes: [{ title: 'Terme', dataIndex: 'terme', key: 'terme' }],
    champs: [{ nom: 'terme', libelle: 'Terme interdit dans les fiches et avis', requis: true }] },
};

function ListeEditable({ config, ecriture }) {
  const { executer } = useAction();
  const [edition, setEdition] = useState(null);
  const [version, setVersion] = useState(0);
  const fin = () => setVersion((x) => x + 1);
  const colonnes = [...config.colonnes, ecriture && {
    title: '', key: 'a', render: (_, l) => (
      <BoutonsLigne actions={[
        { libelle: 'Modifier', onClick: () => setEdition(l) },
        { libelle: 'Supprimer', danger: true, onClick: async () => { if (await executer(() => api.supprimer(config.chemin, l.id), 'Supprimé.')) fin(); } },
      ]} />),
  }].filter(Boolean);
  return (
    <>
      <ListeBackOffice identifiant={`recherche-${config.libelle}`} chemin={config.chemin} colonnes={colonnes} version={version}
                       extra={ecriture && <Button type="primary" icon={<PlusOutlined />} onClick={() => setEdition({})}>Ajouter</Button>} />
      <FormulaireModal ouvert={Boolean(edition)} titre={config.libelle} champs={config.champs} valeursInitiales={edition}
                       onFermer={() => setEdition(null)}
                       onValider={async (v) => {
                         const r = await executer(() => (edition.id ? api.modifier(config.chemin, edition.id, v) : api.creer(config.chemin, v)), 'Enregistré.');
                         if (r) fin();
                         return r;
                       }} />
    </>
  );
}

/** RCH / ADM-REF : synonymes, redirections, termes interdits, recherches sans résultat. */
export default function Recherche() {
  const { utilisateur } = useAuth();
  const ecriture = peutModifier(utilisateur, 'catalogue');
  return (
    <Card>
      <EntetePage titre="Recherche" code="ADM-REF" sousTitre="Améliorer la pertinence du moteur de recherche de la boutique" />
      <Tabs items={[
        { key: 'vides', label: 'Recherches sans résultat', children: (
          <ListeBackOffice identifiant="recherches-vides" chemin={CHEMINS.recherchesSansResultat} rowKey="terme"
                           colonnes={[{ title: 'Terme recherché', dataIndex: 'terme', key: 'terme' },
                             { title: 'Recherches', dataIndex: 'nombre', key: 'nombre', align: 'right' },
                             { title: 'Dernière fois', dataIndex: 'derniere', key: 'derniere', render: dateHeure }]} />) },
        ...Object.entries(LISTES).map(([cle, c]) => ({ key: cle, label: c.libelle, children: <ListeEditable config={c} ecriture={ecriture} /> })),
      ]} />
    </Card>
  );
}
