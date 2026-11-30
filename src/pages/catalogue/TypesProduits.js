import { PlusOutlined } from '@ant-design/icons';
import { Button, Card, Space, Table, Tag } from 'antd';
import { useCallback, useEffect, useState } from 'react';
import { api, CHEMINS } from '../../api/ressources';
import { useAuth } from '../../auth/AuthContext';
import { peutModifier } from '../../auth/droits';
import BoutonsLigne from '../../components/BoutonsLigne';
import EntetePage from '../../components/EntetePage';
import FormulaireModal from '../../components/FormulaireModal';
import useAction from '../../hooks/useAction';
import { viderCacheOptions } from '../../hooks/useOptions';

const FORMATS = [
  { value: 'texte', label: 'Texte' }, { value: 'nombre', label: 'Nombre avec unité' }, { value: 'booleen', label: 'Oui / non' },
  { value: 'liste', label: 'Liste de valeurs' }, { value: 'liste_multiple', label: 'Liste multiple' },
];
const FILTRES = [{ value: 'cases', label: 'Cases à cocher' }, { value: 'curseur', label: 'Curseur numérique' }, { value: 'oui_non', label: 'Oui / non' }];

/** ADM-REF-03/04 : types de produits, caractéristiques techniques et filtres. */
export default function TypesProduits() {
  const { utilisateur } = useAuth();
  const ecriture = peutModifier(utilisateur, 'catalogue');
  const { executer } = useAction();
  const [types, setTypes] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [editionType, setEditionType] = useState(null);
  const [editionCarac, setEditionCarac] = useState(null);

  const charger = useCallback(() => {
    setChargement(true);
    api.get(CHEMINS.typesProduits).then((d) => setTypes(d.results || d)).finally(() => setChargement(false));
  }, []);
  useEffect(() => { charger(); }, [charger]);

  const champsCarac = [
    { nom: 'nom', libelle: 'Nom affiché', requis: true }, { nom: 'code', libelle: 'Code technique', requis: true, aide: 'Ex. ports, puissance' },
    { nom: 'groupe', libelle: 'Groupe', aide: 'Généralités, Performances, Connectivité…' },
    { nom: 'format', libelle: 'Format', type: 'select', requis: true, options: FORMATS }, { nom: 'unite', libelle: 'Unité', aide: 'W, VA, Go, pouces…' },
    { nom: 'obligatoire', libelle: 'Obligatoire', type: 'booleen' }, { nom: 'filtrable', libelle: 'Filtre de liste', type: 'booleen' },
    { nom: 'type_filtre', libelle: 'Type de filtre', type: 'select', options: FILTRES },
    { nom: 'sur_carte', libelle: 'Affichée sur la carte produit', type: 'booleen' }, { nom: 'ordre', libelle: 'Ordre', type: 'nombre', min: 0 },
    { nom: 'aide', libelle: "Texte d'aide pour la saisie" },
  ];

  return (
    <Card>
      <EntetePage titre="Types de produits et caractéristiques" code="ADM-REF-03"
                  sousTitre="Chaque type définit les caractéristiques techniques saisies sur les fiches et les filtres de liste"
                  extra={ecriture && <Button type="primary" icon={<PlusOutlined />} onClick={() => setEditionType({})}>Nouveau type</Button>} />
      <Table rowKey="id" loading={chargement} dataSource={types} pagination={false}
             expandable={{
               defaultExpandAllRows: true,
               expandedRowRender: (t) => (
                 <Table size="small" rowKey="id" pagination={false} dataSource={t.caracteristiques}
                        columns={[
                          { title: 'Caractéristique', dataIndex: 'nom' }, { title: 'Code', dataIndex: 'code' }, { title: 'Groupe', dataIndex: 'groupe' },
                          { title: 'Format', dataIndex: 'format', render: (f, c) => `${FORMATS.find((x) => x.value === f)?.label || f}${c.unite ? ` (${c.unite})` : ''}` },
                          { title: 'Valeurs', dataIndex: 'valeurs_autorisees', render: (v) => (v || []).map((x) => <Tag key={x.id}>{x.valeur}</Tag>) },
                          { title: 'Options', key: 'o', render: (_, c) => (
                            <Space size={2} wrap>{c.obligatoire && <Tag color="red">Obligatoire</Tag>}{c.filtrable && <Tag color="blue">Filtre</Tag>}
                              {c.sur_carte && <Tag>Sur la carte</Tag>}</Space>) },
                          ecriture && { title: '', key: 'a', render: (_, c) => <BoutonsLigne actions={[{ libelle: 'Modifier', onClick: () => setEditionCarac(c) }]} /> },
                        ].filter(Boolean)} />
               ),
             }}
             columns={[
               { title: 'Type de produit', dataIndex: 'nom' },
               { title: 'Modèle de titre', dataIndex: 'modele_titre', render: (v) => v || '—' },
               { title: 'Caractéristiques', key: 'n', render: (_, t) => t.caracteristiques?.length || 0 },
               ecriture && { title: '', key: 'a', render: (_, t) => (
                 <BoutonsLigne actions={[
                   { libelle: 'Modifier', onClick: () => setEditionType(t) },
                   { libelle: 'Ajouter une caractéristique', onClick: () => setEditionCarac({ type_produit: t.id, format: 'texte', groupe: 'Généralités' }) },
                 ]} />) },
             ].filter(Boolean)} />
      <FormulaireModal ouvert={Boolean(editionType)} titre={editionType?.id ? 'Modifier le type' : 'Nouveau type de produit'}
                       champs={[{ nom: 'nom', libelle: 'Nom', requis: true },
                         { nom: 'modele_titre', libelle: 'Modèle de titre', aide: 'Ex. {marque} {modele} {ports} ports' }]}
                       valeursInitiales={editionType} onFermer={() => setEditionType(null)}
                       onValider={async (v) => {
                         const r = await executer(() => (editionType.id ? api.modifier(CHEMINS.typesProduits, editionType.id, v) : api.creer(CHEMINS.typesProduits, v)), 'Type enregistré.');
                         if (r) { viderCacheOptions(); charger(); }
                         return r;
                       }} />
      <FormulaireModal ouvert={Boolean(editionCarac)} titre={editionCarac?.id ? 'Modifier la caractéristique' : 'Nouvelle caractéristique'}
                       champs={champsCarac} valeursInitiales={editionCarac} onFermer={() => setEditionCarac(null)}
                       onValider={async (v) => {
                         const donnees = { ...v, type_produit: editionCarac.type_produit };
                         const r = await executer(() => (editionCarac.id ? api.modifier(CHEMINS.caracteristiques, editionCarac.id, donnees)
                           : api.creer(CHEMINS.caracteristiques, donnees)), 'Caractéristique enregistrée.');
                         if (r) charger();
                         return r;
                       }} />
    </Card>
  );
}
