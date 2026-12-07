import { DownloadOutlined } from '@ant-design/icons';
import { Button, Input, Modal, Space, Statistic, Tag } from 'antd';
import { useCallback, useEffect, useState } from 'react';
import { api, CHEMINS, telecharger } from '../../api/ressources';
import BoutonsLigne from '../../components/BoutonsLigne';
import ListeBackOffice from '../../components/ListeBackOffice';
import useAction from '../../hooks/useAction';
import { dateHeure } from '../../utils/format';

const CANAUX = [{ value: 'email', label: 'E-mail' }, { value: 'sms', label: 'SMS' }, { value: 'whatsapp', label: 'WhatsApp' }];
const STATUTS = [{ value: 'confirme', label: 'Confirmé' }, { value: 'en_attente', label: 'En attente' }, { value: 'desabonne', label: 'Désabonné' }];
const COULEURS = { confirme: 'green', en_attente: 'orange', desabonne: 'default' };
const THEMES = { promotions: 'Promotions', nouveautes: 'Nouveautés', professionnels: 'Professionnels', conseils: 'Conseils' };

/** ADM-MKT : inscrits à la newsletter (double confirmation côté boutique). Export : inscrits confirmés seulement. */
export default function Newsletter({ ecriture }) {
  const { executer } = useAction();
  const [resume, setResume] = useState(null);
  const [version, setVersion] = useState(0);

  const chargerResume = useCallback(() => {
    api.get(CHEMINS.newsletter, { par_page: 1 }).then(setResume).catch(() => setResume(null));
  }, []);
  useEffect(() => { chargerResume(); }, [chargerResume, version]);

  const desinscrire = (l) => {
    let motif = '';
    Modal.confirm({
      title: `Désinscrire ${l.contact} ?`,
      content: <Input placeholder="Motif (ex. demande par téléphone)" onChange={(e) => { motif = e.target.value; }} />,
      okText: 'Désinscrire', okButtonProps: { danger: true }, cancelText: 'Annuler',
      onOk: async () => {
        if (await executer(() => api.action(CHEMINS.newsletter, l.id, 'desinscrire', { motif }), 'Contact désinscrit.')) setVersion((v) => v + 1);
      },
    });
  };

  const colonnes = [
    { title: 'Contact', dataIndex: 'contact', key: 'contact' },
    { title: 'Canal', dataIndex: 'canal', key: 'canal', render: (c) => CANAUX.find((x) => x.value === c)?.label },
    { title: 'Thèmes', dataIndex: 'themes', key: 'themes', render: (t) => (t || []).map((x) => <Tag key={x}>{THEMES[x] || x}</Tag>) },
    { title: 'Statut', dataIndex: 'statut', key: 'statut', render: (s, l) => <Tag color={COULEURS[s]}>{l.statut_libelle}</Tag> },
    { title: 'Consentement', dataIndex: 'consentement_le', key: 'consentement_le', render: dateHeure },
    { title: 'Confirmé le', dataIndex: 'confirme_le', key: 'confirme_le', render: (d) => (d ? dateHeure(d) : '—') },
    ecriture && { title: '', key: '_actions', render: (_, l) => (l.statut !== 'desabonne'
      ? <BoutonsLigne actions={[{ libelle: 'Désinscrire', onClick: () => desinscrire(l) }]} /> : null) },
  ].filter(Boolean);

  const c = resume?.compteurs || {};
  return (
    <>
      <Space size={32} style={{ marginBottom: 16 }} wrap>
        <Statistic title="Inscrits confirmés" value={c.confirme ?? '—'} />
        <Statistic title="En attente de confirmation" value={c.en_attente ?? '—'} />
        <Statistic title="Désabonnés" value={c.desabonne ?? '—'} />
        {resume?.par_theme && Object.entries(resume.par_theme).map(([t, n]) => <Statistic key={t} title={THEMES[t] || t} value={n} />)}
      </Space>
      <ListeBackOffice identifiant="newsletter" chemin={CHEMINS.newsletter} colonnes={colonnes} version={version} exportable={false}
                       rechercheIndice="E-mail ou téléphone…"
                       filtres={[{ nom: 'statut', libelle: 'Statut', options: STATUTS }, { nom: 'canal', libelle: 'Canal', options: CANAUX }]}
                       extra={ecriture && (
                         <Button icon={<DownloadOutlined />}
                                 onClick={() => executer(() => telecharger(`${CHEMINS.newsletter}export/`, {}, 'newsletter-inscrits.csv'))}>
                           Exporter les confirmés (CSV)
                         </Button>)} />
    </>
  );
}
