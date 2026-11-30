import { Alert, Card, Collapse, Input, InputNumber, Space, Switch, Table, Tabs, Tag, Typography } from 'antd';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { api, CHEMINS } from '../../api/ressources';
import { useAuth } from '../../auth/AuthContext';
import { peutModifier } from '../../auth/droits';
import BoutonsLigne from '../../components/BoutonsLigne';
import EntetePage from '../../components/EntetePage';
import TableEditable from '../../components/TableEditable';
import useAction from '../../hooks/useAction';
import { dateHeure } from '../../utils/format';
import { optionsDe, USAGES_MOTIF } from '../../utils/libelles';

function Valeur({ p, ecriture, onEnregistrer }) {
  const [v, setV] = useState(p.valeur);
  const modifie = JSON.stringify(v) !== JSON.stringify(p.valeur);
  useEffect(() => setV(p.valeur), [p.valeur]);
  let champ;
  if (typeof p.valeur === 'boolean') champ = <Switch checked={v} disabled={!ecriture} onChange={setV} />;
  else if (typeof p.valeur === 'number') {
    champ = <InputNumber value={v} disabled={!ecriture} onChange={setV} style={{ width: 180 }}
                         formatter={(x) => `${x}`.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} parser={(x) => Number(x.replace(/\s/g, ''))} />;
  } else champ = <Input value={typeof v === 'string' ? v : JSON.stringify(v)} disabled={!ecriture} onChange={(e) => setV(e.target.value)} style={{ width: 220 }} />;
  return (
    <Space>
      {champ}
      {ecriture && modifie && <BoutonsLigne actions={[{ libelle: 'Enregistrer', primaire: true, onClick: () => onEnregistrer(p, v) }]} />}
    </Space>
  );
}

function ParametresPlateforme({ ecriture }) {
  const { executer } = useAction();
  const [liste, setListe] = useState([]);
  const charger = useCallback(() => api.get(CHEMINS.parametres, { par_page: 100 }).then((d) => setListe(d.results || d)), []);
  useEffect(() => { charger(); }, [charger]);
  const groupes = useMemo(() => liste.reduce((acc, p) => ({ ...acc, [p.groupe || 'Divers']: [...(acc[p.groupe || 'Divers'] || []), p] }), {}), [liste]);
  const enregistrer = async (p, valeur) => {
    if (await executer(() => api.modifier(CHEMINS.parametres, p.cle, { valeur }), 'Paramètre enregistré (journalisé).')) charger();
  };
  if (!liste.length) return <Alert type="info" message="Aucun paramètre en base : les valeurs par défaut du CDC s'appliquent." />;
  return (
    <Collapse defaultActiveKey={Object.keys(groupes)} items={Object.entries(groupes).map(([g, ps]) => ({
      key: g, label: `${g} (${ps.length})`, children: (
        <Table size="small" rowKey="cle" pagination={false} dataSource={ps}
               columns={[
                 { title: 'Paramètre', dataIndex: 'description', render: (d, p) => <>{d}<br /><Typography.Text type="secondary" code style={{ fontSize: 11 }}>{p.cle}</Typography.Text></> },
                 { title: 'Valeur', key: 'v', width: 340, render: (_, p) => <Valeur p={p} ecriture={ecriture} onEnregistrer={enregistrer} /> },
                 { title: 'Modifié le', dataIndex: 'modifie_le', width: 160, render: dateHeure },
               ]} />
      ),
    }))} />
  );
}

const simple = (chemin, identifiant, titre, ecriture) => (
  <TableEditable identifiant={identifiant} chemin={chemin} ecriture={ecriture} titre={titre} suppression
                 colonnes={[{ title: 'Libellé', dataIndex: 'nom', key: 'nom' }]} champs={[{ nom: 'nom', libelle: 'Libellé', requis: true }]} />
);

/** ADM-PAR : paramètres « ex. » du CDC (délais, seuils, montants) et référentiels. */
export default function Parametres() {
  const { utilisateur } = useAuth();
  const ecriture = peutModifier(utilisateur, 'parametres');
  return (
    <Card>
      <EntetePage titre="Paramètres de la plateforme" code="ADM-PAR"
                  sousTitre="Valeurs modifiables sans intervention de l'équipe technique ; chaque modification est journalisée" />
      <Tabs items={[
        { key: 'plateforme', label: 'Délais, seuils et montants', children: <ParametresPlateforme ecriture={ecriture} /> },
        { key: 'motifs', label: 'Motifs', children: (
          <TableEditable identifiant="motifs" chemin={CHEMINS.motifs} ecriture={ecriture} titre="motif" nouvelle={{ actif: true }}
                         filtres={[{ nom: 'usage', libelle: 'Usage', options: optionsDe(USAGES_MOTIF) }]}
                         colonnes={[{ title: 'Libellé', dataIndex: 'libelle', key: 'libelle' }, { title: 'Code', dataIndex: 'code', key: 'code' },
                           { title: 'Usage', dataIndex: 'usage', key: 'usage', render: (u) => USAGES_MOTIF[u]?.[0] || u },
                           { title: 'Actif', dataIndex: 'actif', key: 'actif', render: (a) => (a ? <Tag color="green">Oui</Tag> : <Tag>Non</Tag>) }]}
                         champs={[{ nom: 'libelle', libelle: 'Libellé', requis: true }, { nom: 'code', libelle: 'Code', requis: true },
                           { nom: 'usage', libelle: 'Usage', type: 'select', requis: true, options: optionsDe(USAGES_MOTIF) }, { nom: 'actif', libelle: 'Actif', type: 'booleen' }]} />) },
        { key: 'formes', label: 'Formes juridiques', children: simple(CHEMINS.formesJuridiques, 'formes-juridiques', 'forme juridique', ecriture) },
        { key: 'regimes', label: 'Régimes fiscaux', children: simple(CHEMINS.regimesFiscaux, 'regimes-fiscaux', 'régime fiscal', ecriture) },
        { key: 'divisions', label: 'Divisions fiscales', children: simple(CHEMINS.divisionsFiscales, 'divisions-fiscales', 'division fiscale', ecriture) },
        { key: 'documents', label: 'Documents légaux', children: (
          <TableEditable identifiant="documents-legaux" chemin={CHEMINS.documentsLegaux} ecriture={ecriture} titre="document"
                         colonnes={[{ title: 'Type', dataIndex: 'type', key: 'type' }, { title: 'Version', dataIndex: 'version', key: 'version' },
                           { title: 'En vigueur le', dataIndex: 'en_vigueur_le', key: 'en_vigueur_le', render: dateHeure }]}
                         champs={[{ nom: 'type', libelle: 'Type', requis: true, type: 'select', options: [
                           { value: 'cgv', label: 'CGV' }, { value: 'cgu', label: 'CGU' }, { value: 'cgv_vendeurs', label: 'CGV vendeurs' },
                           { value: 'charte_qualite', label: 'Charte qualité' }, { value: 'grille_commissions', label: 'Grille de commissions' },
                           { value: 'confidentialite', label: 'Politique de confidentialité' }] },
                           { nom: 'version', libelle: 'Version', requis: true }, { nom: 'en_vigueur_le', libelle: 'En vigueur le', type: 'dateheure', requis: true },
                           { nom: 'contenu', libelle: 'Contenu', type: 'zone', lignes: 10 }]} />) },
      ]} />
    </Card>
  );
}
