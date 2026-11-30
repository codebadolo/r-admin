import {
  DatePicker, Form, Input, InputNumber, Modal, Select, Switch,
} from 'antd';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';

/**
 * Formulaire en fenêtre modale décrit par un schéma de champs :
 * { nom, libelle, type: texte|zone|nombre|fcfa|pourcentage|select|multiple|booleen|date|dateheure|email,
 *   options, requis, aide, desactive, min, max }
 * `onValider(valeurs)` est asynchrone ; la modale se ferme si elle renvoie une valeur non `undefined`.
 */
export default function FormulaireModal({
  ouvert, titre, champs, valeursInitiales, onValider, onFermer, texteValider = 'Enregistrer', danger = false, largeur = 560,
}) {
  const [form] = Form.useForm();
  const [envoi, setEnvoi] = useState(false);

  useEffect(() => {
    if (!ouvert) return;
    const init = { ...(valeursInitiales || {}) };
    champs.forEach((c) => {
      if ((c.type === 'date' || c.type === 'dateheure') && init[c.nom]) init[c.nom] = dayjs(init[c.nom]);
    });
    form.resetFields();
    form.setFieldsValue(init);
  }, [ouvert]); // eslint-disable-line react-hooks/exhaustive-deps

  const valider = async () => {
    const v = await form.validateFields();
    const sortie = { ...v };
    champs.forEach((c) => {
      if (c.type === 'date' && sortie[c.nom]) sortie[c.nom] = sortie[c.nom].format('YYYY-MM-DD');
      if (c.type === 'dateheure' && sortie[c.nom]) sortie[c.nom] = sortie[c.nom].toISOString();
    });
    setEnvoi(true);
    try {
      const r = await onValider(sortie);
      if (r !== undefined) onFermer();
    } finally {
      setEnvoi(false);
    }
  };

  const controle = (c) => {
    switch (c.type) {
      case 'zone': return <Input.TextArea rows={c.lignes || 3} disabled={c.desactive} />;
      case 'nombre': return <InputNumber style={{ width: '100%' }} min={c.min} max={c.max} disabled={c.desactive} />;
      case 'fcfa': return <InputNumber style={{ width: '100%' }} min={c.min ?? 0} step={500} addonAfter="FCFA"
                                       formatter={(x) => `${x}`.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}
                                       parser={(x) => x.replace(/\s/g, '')} disabled={c.desactive} />;
      case 'pourcentage': return <InputNumber style={{ width: '100%' }} min={0} max={100} step={0.5} addonAfter="%" disabled={c.desactive} />;
      case 'select': return <Select options={c.options} showSearch optionFilterProp="label" allowClear={!c.requis} disabled={c.desactive} />;
      case 'multiple': return <Select mode="multiple" options={c.options} optionFilterProp="label" disabled={c.desactive} />;
      case 'booleen': return <Switch disabled={c.desactive} />;
      case 'date': return <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" disabled={c.desactive} />;
      case 'dateheure': return <DatePicker showTime style={{ width: '100%' }} format="DD/MM/YYYY HH:mm" disabled={c.desactive} />;
      default: return <Input type={c.type === 'email' ? 'email' : 'text'} disabled={c.desactive} />;
    }
  };

  return (
    <Modal open={ouvert} title={titre} onCancel={onFermer} onOk={valider} confirmLoading={envoi} okText={texteValider}
           cancelText="Annuler" okButtonProps={{ danger }} width={largeur} destroyOnHidden>
      <Form form={form} layout="vertical" requiredMark="optional">
        {champs.filter((c) => !c.cache).map((c) => (
          <Form.Item key={c.nom} name={c.nom} label={c.libelle} extra={c.aide}
                     valuePropName={c.type === 'booleen' ? 'checked' : 'value'}
                     rules={c.requis ? [{ required: true, message: 'Champ obligatoire.' }] : undefined}>
            {controle(c)}
          </Form.Item>
        ))}
      </Form>
    </Modal>
  );
}
