import { Divider, Form, Input, InputNumber, Modal, Select, Switch, Typography } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import { api, CHEMINS } from '../../api/ressources';
import useAction from '../../hooks/useAction';

/** Type de produit effectif d'une catégorie (hérité du parent si absent), comme Categorie.type_effectif(). */
function typeEffectif(categorieId, categories) {
  let c = categories.find((x) => x.id === categorieId);
  while (c) {
    if (c.type_produit) return c.type_produit;
    const parent = c.parent;
    c = categories.find((x) => x.id === parent);
  }
  return null;
}

function champCarac(c) {
  if (c.format === 'nombre') return <InputNumber style={{ width: '100%' }} addonAfter={c.unite || undefined} />;
  if (c.format === 'booleen') return <Switch />;
  if (c.format === 'liste' || c.format === 'liste_multiple') {
    return <Select mode={c.format === 'liste_multiple' ? 'multiple' : undefined} allowClear
                   options={(c.valeurs_autorisees || []).map((v) => ({ value: v.valeur, label: v.valeur }))} />;
  }
  return <Input />;
}

/**
 * ADM-REF-07/08 : création ou modification complète d'une fiche (identité, points forts, logistique et
 * caractéristiques techniques du type de la catégorie, obligatoires selon le type).
 */
export default function CreationFiche({ ouvert, onFermer, onCree, marques, produit }) {
  const [form] = Form.useForm();
  const { executer, enCours } = useAction();
  const [categories, setCategories] = useState([]);
  const [types, setTypes] = useState([]);
  const categorie = Form.useWatch('categorie', form);

  useEffect(() => {
    if (!ouvert) return;
    form.resetFields();
    api.get(CHEMINS.categories).then((d) => setCategories(d.results || d));
    api.get(CHEMINS.typesProduits).then((d) => setTypes(d.results || d));
    if (produit) {
      const init = {
        ...Object.fromEntries(['titre', 'marque', 'categorie', 'reference_fabricant', 'gamme', 'modele', 'description', 'mots_cles',
          'longueur_mm', 'largeur_mm', 'hauteur_mm', 'consignes_securite'].map((k) => [k, produit[k]])),
        poids_kg: produit.poids_kg ? Number(produit.poids_kg) : undefined,
        eans: (produit.eans_codes || []).join(', '),
        points_forts: (produit.points_forts || []).join('\n'),
      };
      (produit.valeurs_saisies || []).forEach((v) => { init[`c_${v.caracteristique}`] = v.valeur; });
      form.setFieldsValue(init);
    }
  }, [ouvert, form, produit]);

  const caracs = useMemo(() => {
    const t = types.find((x) => x.id === typeEffectif(categorie, categories));
    return [...(t?.caracteristiques || [])].sort((a, b) => a.ordre - b.ordre);
  }, [categorie, categories, types]);

  const valider = async () => {
    const v = await form.validateFields();
    const valeurs = caracs.filter((c) => v[`c_${c.id}`] !== undefined && v[`c_${c.id}`] !== null && v[`c_${c.id}`] !== ''
      && !(Array.isArray(v[`c_${c.id}`]) && !v[`c_${c.id}`].length))
      .map((c) => ({ caracteristique: c.id, valeur: v[`c_${c.id}`] }));
    const donnees = Object.fromEntries(Object.entries(v).filter(([k]) => !k.startsWith('c_')));
    donnees.eans = (donnees.eans || '').split(/[\s,;]+/).filter(Boolean);
    donnees.points_forts = (donnees.points_forts || '').split('\n').map((x) => x.trim()).filter(Boolean);
    const r = await executer(
      () => (produit ? api.modifier(CHEMINS.produits, produit.id, { ...donnees, valeurs })
        : api.creer(CHEMINS.produits, { ...donnees, valeurs, statut: 'publiee' })),
      produit ? 'Fiche enregistrée.' : 'Fiche créée et publiée.');
    if (r) { onCree(r); onFermer(); }
  };

  return (
    <Modal open={ouvert} title={produit ? `Modifier la fiche ${produit.sku}` : 'Nouvelle fiche produit'} onCancel={onFermer}
           onOk={valider} confirmLoading={enCours} okText={produit ? 'Enregistrer' : 'Créer la fiche'} cancelText="Annuler"
           width={860} destroyOnHidden>
      <Form form={form} layout="vertical" requiredMark="optional">
        <Form.Item name="titre" label="Titre" rules={[{ required: true, message: 'Champ obligatoire.' }]}
                   extra="Composez-le comme un catalogue de distributeur : marque, gamme, modèle, caractéristiques clés, (référence fabricant).">
          <Input />
        </Form.Item>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <Form.Item name="marque" label="Marque" rules={[{ required: true, message: 'Champ obligatoire.' }]}>
            <Select showSearch optionFilterProp="label" options={marques} />
          </Form.Item>
          <Form.Item name="categorie" label="Catégorie" rules={[{ required: true, message: 'Champ obligatoire.' }]}>
            <Select showSearch optionFilterProp="label" options={categories.map((c) => ({ value: c.id, label: c.nom }))} />
          </Form.Item>
          <Form.Item name="reference_fabricant" label="Référence fabricant" rules={[{ required: true, message: 'Champ obligatoire.' }]}><Input /></Form.Item>
          <Form.Item name="eans" label="Codes EAN (séparés par des virgules)"><Input /></Form.Item>
          <Form.Item name="gamme" label="Gamme"><Input /></Form.Item>
          <Form.Item name="modele" label="Modèle"><Input /></Form.Item>
        </div>
        <Form.Item name="points_forts" label="Points forts (un par ligne, 3 à 6)"><Input.TextArea rows={4} /></Form.Item>
        <Form.Item name="description" label="Description"><Input.TextArea rows={5} /></Form.Item>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
          <Form.Item name="poids_kg" label="Poids (kg)"><InputNumber min={0} step={0.1} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="largeur_mm" label="Largeur (mm)"><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="longueur_mm" label="Profondeur (mm)"><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="hauteur_mm" label="Hauteur (mm)"><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
        </div>
        <Form.Item name="mots_cles" label="Mots-clés (recherche)"><Input /></Form.Item>
        {categorie && (
          <>
            <Divider orientation="left" plain>Caractéristiques techniques</Divider>
            {!caracs.length && <Typography.Text type="secondary">Aucun type de produit associé à cette catégorie.</Typography.Text>}
            {[...new Set(caracs.map((c) => c.groupe || 'Généralités'))].map((groupe) => (
              <div key={groupe}>
                <Typography.Text strong style={{ display: 'block', margin: '8px 0' }}>{groupe}</Typography.Text>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {caracs.filter((c) => (c.groupe || 'Généralités') === groupe).map((c) => (
                <Form.Item key={c.id} name={`c_${c.id}`} label={c.nom} extra={c.aide}
                           valuePropName={c.format === 'booleen' ? 'checked' : 'value'}
                           initialValue={c.format === 'booleen' && c.obligatoire && !produit ? false : undefined}
                           rules={c.obligatoire && c.format !== 'booleen' ? [{ required: true, message: 'Caractéristique obligatoire.' }] : undefined}>
                  {champCarac(c)}
                </Form.Item>
              ))}
                </div>
              </div>
            ))}
          </>
        )}
      </Form>
    </Modal>
  );
}
