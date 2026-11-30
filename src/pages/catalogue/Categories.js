import { PlusOutlined } from '@ant-design/icons';
import { Button, Card, Input, Table, Tag } from 'antd';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { api, CHEMINS } from '../../api/ressources';
import { useAuth } from '../../auth/AuthContext';
import { peutModifier } from '../../auth/droits';
import BoutonsLigne from '../../components/BoutonsLigne';
import EntetePage from '../../components/EntetePage';
import FormulaireModal from '../../components/FormulaireModal';
import useAction from '../../hooks/useAction';
import useOptions, { libelleOption, viderCacheOptions } from '../../hooks/useOptions';

function arbre(liste) {
  const parId = new Map(liste.map((c) => [c.id, { ...c, children: [] }]));
  const racines = [];
  parId.forEach((c) => (c.parent && parId.has(c.parent) ? parId.get(c.parent).children.push(c) : racines.push(c)));
  const nettoyer = (n) => ({ ...n, children: n.children.length ? n.children.sort((a, b) => a.ordre - b.ordre).map(nettoyer) : undefined });
  return racines.sort((a, b) => a.ordre - b.ordre).map(nettoyer);
}

/** ADM-REF-01/02 : arborescence des catégories, commission par défaut, catégories réglementées. */
export default function Categories() {
  const { utilisateur } = useAuth();
  const ecriture = peutModifier(utilisateur, 'catalogue');
  const { executer } = useAction();
  const types = useOptions(CHEMINS.typesProduits, 'nom', 'id', {});
  const [liste, setListe] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [filtre, setFiltre] = useState('');
  const [edition, setEdition] = useState(null);

  const charger = useCallback(() => {
    setChargement(true);
    api.get(CHEMINS.categories).then((d) => setListe(d.results || d)).finally(() => setChargement(false));
  }, []);
  useEffect(() => { charger(); }, [charger]);

  const donnees = useMemo(() => {
    if (!filtre) return arbre(liste);
    return liste.filter((c) => c.nom.toLowerCase().includes(filtre.toLowerCase()));
  }, [liste, filtre]);
  const optionsParents = liste.map((c) => ({ value: c.id, label: c.nom }));

  const champs = [
    { nom: 'nom', libelle: 'Nom', requis: true },
    { nom: 'parent', libelle: 'Catégorie parente', type: 'select', options: optionsParents },
    { nom: 'type_produit', libelle: 'Type de produit (caractéristiques et filtres)', type: 'select', options: types },
    { nom: 'ordre', libelle: "Ordre d'affichage", type: 'nombre', min: 0 },
    { nom: 'taux_commission_defaut', libelle: 'Commission par défaut', type: 'pourcentage' },
    { nom: 'active', libelle: 'Active', type: 'booleen' },
    { nom: 'reglementee', libelle: 'Catégorie réglementée (vendeurs autorisés uniquement)', type: 'booleen' },
    { nom: 'texte_intro', libelle: "Texte d'introduction", type: 'zone' },
    { nom: 'seo_titre', libelle: 'Titre SEO' }, { nom: 'seo_description', libelle: 'Description SEO', type: 'zone' },
  ];

  const enregistrer = async (v) => {
    const r = await executer(() => (edition.slug ? api.modifier(CHEMINS.categories, edition.slug, v) : api.creer(CHEMINS.categories, v)),
      'Catégorie enregistrée.');
    if (r) { viderCacheOptions(); charger(); }
    return r;
  };

  return (
    <Card>
      <EntetePage titre="Catégories" code="ADM-REF-01" sousTitre="Arborescence du méga-menu et règles par catégorie"
                  extra={ecriture && <Button type="primary" icon={<PlusOutlined />} onClick={() => setEdition({ active: true, ordre: 0 })}>Nouvelle catégorie</Button>} />
      <Input.Search placeholder="Filtrer les catégories" allowClear style={{ width: 300, marginBottom: 12 }} onChange={(e) => setFiltre(e.target.value)} />
      <Table rowKey="id" loading={chargement} dataSource={donnees} pagination={false} defaultExpandAllRows
             columns={[
               { title: 'Nom', dataIndex: 'nom' },
               { title: 'Type de produit', dataIndex: 'type_produit', render: (t) => libelleOption(types, t) },
               { title: 'Commission', dataIndex: 'taux_commission_defaut', render: (t) => (t ? `${t} %` : 'Taux général') },
               { title: 'Statut', key: 's', render: (_, c) => <>{c.active ? <Tag color="green">Active</Tag> : <Tag>Inactive</Tag>}{c.reglementee && <Tag color="orange">Réglementée</Tag>}</> },
               ecriture && { title: '', key: 'a', render: (_, c) => (
                 <BoutonsLigne actions={[
                   { libelle: 'Modifier', onClick: () => setEdition(c) },
                   { libelle: 'Sous-catégorie', onClick: () => setEdition({ parent: c.id, active: true, ordre: 0 }) },
                 ]} />) },
             ].filter(Boolean)} />
      <FormulaireModal ouvert={Boolean(edition)} titre={edition?.slug ? `Modifier « ${edition.nom} »` : 'Nouvelle catégorie'}
                       champs={champs} valeursInitiales={edition} onFermer={() => setEdition(null)} onValider={enregistrer} />
    </Card>
  );
}
