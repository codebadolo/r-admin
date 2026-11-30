import { PlusOutlined } from '@ant-design/icons';
import { Button, Card, Tag } from 'antd';
import { useState } from 'react';
import { api, CHEMINS } from '../../api/ressources';
import { useAuth } from '../../auth/AuthContext';
import { peutModifier } from '../../auth/droits';
import BoutonsLigne from '../../components/BoutonsLigne';
import EntetePage from '../../components/EntetePage';
import FormulaireModal from '../../components/FormulaireModal';
import ListeBackOffice from '../../components/ListeBackOffice';
import useAction from '../../hooks/useAction';
import { viderCacheOptions } from '../../hooks/useOptions';

const CHAMPS = [
  { nom: 'nom', libelle: 'Nom', requis: true }, { nom: 'pays', libelle: "Pays d'origine" },
  { nom: 'site_officiel', libelle: 'Site officiel' }, { nom: 'description', libelle: 'Description', type: 'zone' },
  { nom: 'ordre', libelle: 'Ordre', type: 'nombre', min: 0 },
  { nom: 'page_active', libelle: 'Page marque active', type: 'booleen' },
  { nom: 'recommandee', libelle: "Marque recommandée (page d'accueil)", type: 'booleen' },
];

/** ADM-REF-05 : marques. */
export default function Marques() {
  const { utilisateur } = useAuth();
  const ecriture = peutModifier(utilisateur, 'catalogue');
  const { executer } = useAction();
  const [edition, setEdition] = useState(null);
  const [version, setVersion] = useState(0);

  const colonnes = [
    { title: 'Marque', dataIndex: 'nom', key: 'nom' }, { title: 'Pays', dataIndex: 'pays', key: 'pays' },
    { title: 'Site', dataIndex: 'site_officiel', key: 'site_officiel' },
    { title: 'Page', dataIndex: 'page_active', key: 'page_active', render: (v) => (v ? <Tag color="green">Active</Tag> : <Tag>Masquée</Tag>) },
    { title: 'Recommandée', dataIndex: 'recommandee', key: 'recommandee', render: (v) => (v ? <Tag color="gold">Oui</Tag> : '—') },
    ecriture && { title: '', key: 'a', render: (_, m) => <BoutonsLigne actions={[{ libelle: 'Modifier', onClick: () => setEdition(m) }]} /> },
  ].filter(Boolean);

  return (
    <Card>
      <EntetePage titre="Marques" code="ADM-REF-05"
                  extra={ecriture && <Button type="primary" icon={<PlusOutlined />} onClick={() => setEdition({ page_active: true })}>Nouvelle marque</Button>} />
      <ListeBackOffice identifiant="marques" chemin={CHEMINS.marques} colonnes={colonnes} version={version}
                       filtres={[{ nom: 'recommandee', libelle: 'Recommandée', options: [{ value: 'true', label: 'Oui' }, { value: 'false', label: 'Non' }] }]} />
      <FormulaireModal ouvert={Boolean(edition)} titre={edition?.slug ? `Modifier ${edition.nom}` : 'Nouvelle marque'} champs={CHAMPS}
                       valeursInitiales={edition} onFermer={() => setEdition(null)}
                       onValider={async (v) => {
                         const r = await executer(() => (edition.slug ? api.modifier(CHEMINS.marques, edition.slug, v) : api.creer(CHEMINS.marques, v)), 'Marque enregistrée.');
                         if (r) { viderCacheOptions(); setVersion((x) => x + 1); }
                         return r;
                       }} />
    </Card>
  );
}
