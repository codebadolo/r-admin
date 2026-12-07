import { DownloadOutlined, ReloadOutlined, SettingOutlined, StarOutlined } from '@ant-design/icons';
import {
  App, Button, Checkbox, Dropdown, Input, Popover, Select, Space, Table, Typography,
} from 'antd';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { messageErreur } from '../api/client';
import { lister } from '../api/ressources';
import { useAuth } from '../auth/AuthContext';
import { exporterTableur } from '../utils/export';

const MAX_EXPORT = 2000;
const AUCUN = {};

function lireStockage(cle, defaut) {
  try {
    const v = localStorage.getItem(cle);
    return v ? JSON.parse(v) : defaut;
  } catch {
    return defaut;
  }
}

function ecrireStockage(cle, valeur) {
  try {
    localStorage.setItem(cle, JSON.stringify(valeur));
  } catch {
    /* stockage indisponible : on ignore */
  }
}

/**
 * Liste du back-office conforme au CDC §5 : recherche, filtres, tri, choix des colonnes,
 * sélection multiple avec actions groupées, export tableur, filtres favoris mémorisés par utilisateur.
 *
 * Props :
 * - identifiant : clé unique de la liste (mémorisation colonnes / favoris)
 * - chemin : endpoint DRF paginé
 * - colonnes : colonnes antd ; `tri: 'champ'` rend la colonne triable côté serveur (?ordering=)
 * - filtres : [{ nom, libelle, options: [{ value, label }], multiple? }]
 * - filtresInitiaux : valeurs de départ (ex. issues de l'URL)
 * - actionsGroupees : [{ cle, libelle, danger?, executer: async (lignes) => void }]
 * - onClicLigne : (ligne) => void
 */
export default function ListeBackOffice({
  identifiant, chemin, colonnes, filtres = [], filtresInitiaux = {}, rechercheIndice = 'Rechercher…',
  rowKey = 'id', actionsGroupees = [], onClicLigne, parametresFixes = AUCUN, titreExport, version = 0, extra,
  expandable, exportable = true,
}) {
  const { message } = App.useApp();
  const { utilisateur } = useAuth();
  const prefixe = `rohstore:${utilisateur?.id}:liste:${identifiant}`;

  const [lignes, setLignes] = useState([]);
  const [total, setTotal] = useState(0);
  const [chargement, setChargement] = useState(false);
  const [page, setPage] = useState(1);
  const [parPage, setParPage] = useState(24);
  const [recherche, setRecherche] = useState('');
  const [saisie, setSaisie] = useState('');
  const [valeursFiltres, setValeursFiltres] = useState(filtresInitiaux);
  const [tri, setTri] = useState(null);
  const [selection, setSelection] = useState([]);
  const [masquees, setMasquees] = useState(() => lireStockage(`${prefixe}:colonnes-masquees`, []));
  const [favoris, setFavoris] = useState(() => lireStockage(`${prefixe}:favoris`, []));
  const [nomFavori, setNomFavori] = useState('');

  // Les filtres venant de l'URL (ex. lien depuis la file d'actions) remplacent les filtres courants
  const signatureInitiaux = JSON.stringify(filtresInitiaux);
  useEffect(() => {
    setValeursFiltres(JSON.parse(signatureInitiaux));
    setPage(1);
  }, [signatureInitiaux]);

  const signatureFixes = JSON.stringify(parametresFixes);
  const parametres = useMemo(() => {
    const p = { ...JSON.parse(signatureFixes), page, par_page: parPage };
    if (recherche) p.search = recherche;
    if (tri) p.ordering = tri;
    Object.entries(valeursFiltres).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '' && !(Array.isArray(v) && !v.length)) p[k] = Array.isArray(v) ? v.join(',') : v;
    });
    return p;
  }, [signatureFixes, page, parPage, recherche, tri, valeursFiltres]);

  const charger = useCallback(() => {
    setChargement(true);
    lister(chemin, parametres)
      .then((d) => {
        setLignes(d.results ?? d);
        setTotal(d.count ?? (d.results ?? d).length);
      })
      .catch((e) => message.error(messageErreur(e, 'Chargement de la liste impossible.')))
      .finally(() => setChargement(false));
  }, [chemin, parametres, message, version]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { charger(); }, [charger]);

  const colonnesAffichees = useMemo(
    () => colonnes
      .filter((c) => !masquees.includes(c.key || c.dataIndex))
      .map((c) => (c.tri ? { ...c, sorter: true, sortOrder: tri === c.tri ? 'ascend' : tri === `-${c.tri}` ? 'descend' : null } : c)),
    [colonnes, masquees, tri]
  );

  const changerTable = (pagination, _filtres, sorter) => {
    setPage(pagination.current);
    setParPage(pagination.pageSize);
    const col = colonnes.find((c) => (c.key || c.dataIndex) === (sorter.columnKey || sorter.field));
    setTri(sorter.order && col?.tri ? `${sorter.order === 'descend' ? '-' : ''}${col.tri}` : null);
  };

  const basculerColonne = (cle, visible) => {
    const suivant = visible ? masquees.filter((m) => m !== cle) : [...masquees, cle];
    setMasquees(suivant);
    ecrireStockage(`${prefixe}:colonnes-masquees`, suivant);
  };

  const enregistrerFavori = () => {
    if (!nomFavori.trim()) return;
    const suivant = [...favoris.filter((f) => f.nom !== nomFavori.trim()),
      { nom: nomFavori.trim(), recherche, filtres: valeursFiltres, tri }];
    setFavoris(suivant);
    ecrireStockage(`${prefixe}:favoris`, suivant);
    setNomFavori('');
    message.success('Filtres enregistrés dans vos favoris.');
  };

  const appliquerFavori = (f) => {
    setRecherche(f.recherche || '');
    setSaisie(f.recherche || '');
    setValeursFiltres(f.filtres || {});
    setTri(f.tri || null);
    setPage(1);
  };

  const supprimerFavori = (nom) => {
    const suivant = favoris.filter((f) => f.nom !== nom);
    setFavoris(suivant);
    ecrireStockage(`${prefixe}:favoris`, suivant);
  };

  const exporter = async (tout) => {
    const colonnesExport = colonnesAffichees.filter((c) => c.dataIndex || c.exportValeur);
    if (!tout) {
      const lignesExport = selection.length ? lignes.filter((l) => selection.includes(l[rowKey])) : lignes;
      exporterTableur(titreExport || identifiant, colonnesExport, lignesExport);
      return;
    }
    const cle = 'export';
    message.loading({ content: 'Préparation de l’export…', key: cle, duration: 0 });
    try {
      const toutes = [];
      for (let p = 1; toutes.length < Math.min(total, MAX_EXPORT); p += 1) {
        const d = await lister(chemin, { ...parametres, page: p, par_page: 100 });
        toutes.push(...(d.results ?? d));
        if (!d.next) break;
      }
      exporterTableur(titreExport || identifiant, colonnesExport, toutes.slice(0, MAX_EXPORT));
      message.success({ content: `${Math.min(toutes.length, MAX_EXPORT)} lignes exportées.`, key: cle });
    } catch (e) {
      message.error({ content: messageErreur(e, 'Export impossible.'), key: cle });
    }
  };

  const executerAction = async (action) => {
    const choisies = lignes.filter((l) => selection.includes(l[rowKey]));
    try {
      await action.executer(choisies);
      setSelection([]);
      charger();
    } catch (e) {
      message.error(messageErreur(e));
    }
  };

  const menuColonnes = (
    <Space direction="vertical">
      {colonnes.map((c) => {
        const cle = c.key || c.dataIndex;
        return (
          <Checkbox key={cle} checked={!masquees.includes(cle)} onChange={(e) => basculerColonne(cle, e.target.checked)}>
            {c.title}
          </Checkbox>
        );
      })}
    </Space>
  );

  const menuFavoris = (
    <Space direction="vertical" style={{ width: 260 }}>
      {favoris.length ? favoris.map((f) => (
        <div key={f.nom} style={{ display: 'flex', justifyContent: 'space-between' }}>
          <Button type="link" size="small" onClick={() => appliquerFavori(f)} style={{ padding: 0 }}>{f.nom}</Button>
          <Button type="text" size="small" danger onClick={() => supprimerFavori(f.nom)}>Supprimer</Button>
        </div>
      )) : <Typography.Text type="secondary">Aucun favori enregistré.</Typography.Text>}
      <Space.Compact style={{ width: '100%' }}>
        <Input size="small" placeholder="Nom du favori" value={nomFavori} onChange={(e) => setNomFavori(e.target.value)}
               onPressEnter={enregistrerFavori} />
        <Button size="small" type="primary" onClick={enregistrerFavori}>Enregistrer</Button>
      </Space.Compact>
    </Space>
  );

  return (
    <Space direction="vertical" size={12} style={{ width: '100%' }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <Input.Search allowClear placeholder={rechercheIndice} style={{ width: 280 }} value={saisie}
                      onChange={(e) => setSaisie(e.target.value)}
                      onSearch={(v) => { setRecherche(v.trim()); setPage(1); }} />
        {filtres.map((f) => (
          <Select key={f.nom} allowClear placeholder={f.libelle} style={{ minWidth: 180 }} options={f.options}
                  mode={f.multiple ? 'multiple' : undefined} value={valeursFiltres[f.nom]}
                  onChange={(v) => { setValeursFiltres((x) => ({ ...x, [f.nom]: v })); setPage(1); }} />
        ))}
        <div style={{ flex: 1 }} />
        {extra}
        <Popover trigger="click" placement="bottomRight" title="Filtres favoris" content={menuFavoris}>
          <Button icon={<StarOutlined />}>Favoris</Button>
        </Popover>
        <Popover trigger="click" placement="bottomRight" title="Colonnes affichées" content={menuColonnes}>
          <Button icon={<SettingOutlined />}>Colonnes</Button>
        </Popover>
        {exportable && <Dropdown menu={{
          items: [
            { key: 'page', label: selection.length ? `Lignes sélectionnées (${selection.length})` : 'Page affichée' },
            { key: 'tout', label: `Tous les résultats filtrés (max ${MAX_EXPORT})` },
          ],
          onClick: ({ key }) => exporter(key === 'tout'),
        }}>
          <Button icon={<DownloadOutlined />}>Exporter</Button>
        </Dropdown>}
        <Button icon={<ReloadOutlined />} onClick={charger} aria-label="Actualiser" />
      </div>

      {selection.length > 0 && actionsGroupees.length > 0 && (
        <Space>
          <Typography.Text>{selection.length} sélectionné(s)</Typography.Text>
          {actionsGroupees.map((a) => (
            <Button key={a.cle} danger={a.danger} onClick={() => executerAction(a)}>{a.libelle}</Button>
          ))}
        </Space>
      )}

      <Table
        rowKey={rowKey}
        size="middle"
        loading={chargement}
        columns={colonnesAffichees}
        dataSource={lignes}
        onChange={changerTable}
        scroll={{ x: 'max-content' }}
        expandable={expandable}
        rowSelection={{ selectedRowKeys: selection, onChange: setSelection, preserveSelectedRowKeys: false }}
        onRow={onClicLigne ? (l) => ({
          onClick: (e) => { if (!e.target.closest('.ant-table-selection-column')) onClicLigne(l); },
          style: { cursor: 'pointer' },
        }) : undefined}
        pagination={{
          current: page, pageSize: parPage, total, showSizeChanger: true, pageSizeOptions: [12, 24, 48, 100],
          showTotal: (t) => `${t} résultat${t > 1 ? 's' : ''}`,
        }}
      />
    </Space>
  );
}
