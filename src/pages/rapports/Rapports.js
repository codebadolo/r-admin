import { DownloadOutlined, PrinterOutlined } from '@ant-design/icons';
import {
  Alert, Button, Card, Col, DatePicker, Empty, Row, Select, Skeleton, Space, Statistic, Table, Tag, Typography,
} from 'antd';
import dayjs from 'dayjs';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { messageErreur } from '../../api/client';
import { rapports } from '../../api/ressources';
import EntetePage from '../../components/EntetePage';
import { exporterTableur } from '../../utils/export';
import { date, fcfaCourt, formaterValeur } from '../../utils/format';

const COULEURS = ['#1677ff', '#f57c00', '#13a8a8', '#722ed1'];
const RACCOURCIS = [
  { label: '7 derniers jours', value: [dayjs().subtract(6, 'day'), dayjs()] },
  { label: '30 derniers jours', value: [dayjs().subtract(29, 'day'), dayjs()] },
  { label: 'Ce mois-ci', value: [dayjs().startOf('month'), dayjs()] },
  { label: 'Mois dernier', value: [dayjs().subtract(1, 'month').startOf('month'), dayjs().subtract(1, 'month').endOf('month')] },
  { label: '90 derniers jours', value: [dayjs().subtract(89, 'day'), dayjs()] },
];

const formater = (v, unite) => (unite === 'date' ? date(v) : unite === 'heures' ? (v == null ? '—' : `${v} h`) : formaterValeur(v, unite));

function Synthese({ indicateurs }) {
  return (
    <Row gutter={[12, 12]}>
      {indicateurs.map((s) => (
        <Col key={s.code} xs={24} sm={12} lg={8} xl={6}>
          <Card size="small">
            <Statistic title={s.libelle} value={formater(s.valeur, s.unite)} />
            {s.precedent !== null && s.precedent !== undefined && (
              <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                Période précédente : {formater(s.precedent, s.unite)}
                {s.variation !== null && s.variation !== undefined && (
                  <Tag style={{ marginLeft: 6 }} color={s.variation >= 0 ? 'green' : 'red'}>{s.variation > 0 ? '+' : ''}{s.variation} %</Tag>
                )}
              </Typography.Text>
            )}
          </Card>
        </Col>
      ))}
    </Row>
  );
}

function Graphique({ g }) {
  if (!g?.donnees?.length) return <Empty description="Aucune donnée sur la période" />;
  const unite = g.series[0]?.unite;
  const axe = (v) => (unite === 'fcfa' ? fcfaCourt(v) : unite === 'pourcentage' ? `${v} %` : v);
  const libelleX = (v) => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}/.test(v) ? dayjs(v).format('DD/MM') : (v && v.length > 18 ? `${v.slice(0, 17)}…` : v));
  const infobulle = (v, nom, item) => [formater(v, g.series.find((s) => s.libelle === nom)?.unite || unite), nom];
  return (
    <ResponsiveContainer width="100%" height={320}>
      {g.type === 'ligne' ? (
        <LineChart data={g.donnees} margin={{ left: 8, right: 16 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey={g.x} tickFormatter={libelleX} minTickGap={16} tick={{ fontSize: 12 }} />
          <YAxis tickFormatter={axe} width={64} />
          <Tooltip formatter={infobulle} labelFormatter={(l) => (/^\d{4}-/.test(l) ? dayjs(l).format('dddd D MMMM YYYY') : l)} />
          <Legend />
          {g.series.map((s, i) => <Line key={s.cle} dataKey={s.cle} name={s.libelle} stroke={COULEURS[i]} strokeWidth={2} dot={false} />)}
        </LineChart>
      ) : (
        <BarChart data={g.donnees} margin={{ left: 8, right: 16, bottom: 40 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey={g.x} tickFormatter={libelleX} interval={0} angle={-25} textAnchor="end" tick={{ fontSize: 11 }} />
          <YAxis tickFormatter={axe} width={64} />
          <Tooltip formatter={infobulle} />
          {g.series.length > 1 && <Legend verticalAlign="top" />}
          {g.series.map((s, i) => <Bar key={s.cle} dataKey={s.cle} name={s.libelle} fill={COULEURS[i]} radius={[4, 4, 0, 0]} />)}
        </BarChart>
      )}
    </ResponsiveContainer>
  );
}

function TableauRapport({ t }) {
  const colonnes = t.colonnes.map((c) => ({
    title: c.libelle, dataIndex: c.cle, key: c.cle, align: c.unite && c.unite !== 'date' ? 'right' : undefined,
    render: (v) => (c.unite ? formater(v, c.unite) : (/^\d{4}-\d{2}-\d{2}$/.test(v) ? date(v) : v ?? '—')),
    sorter: (a, b) => (typeof a[c.cle] === 'number' ? a[c.cle] - b[c.cle] : String(a[c.cle] ?? '').localeCompare(String(b[c.cle] ?? ''))),
  }));
  return <Table size="small" rowKey={(l, i) => `${l.cle}-${i}`} columns={colonnes} dataSource={t.lignes} pagination={{ pageSize: 15 }} scroll={{ x: 'max-content' }} />;
}

/** ADM-RAP (CDC §5.13) : période, comparaison à la période précédente, filtres, graphique, tableau, export tableur et PDF. */
export default function Rapports() {
  const [params, setParams] = useSearchParams();
  const [catalogue, setCatalogue] = useState([]);
  const [donnees, setDonnees] = useState(null);
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState(null);
  const [periode, setPeriode] = useState(RACCOURCIS[1].value);
  const [dimension, setDimension] = useState(undefined);
  const code = params.get('rapport') || 'ventes';

  useEffect(() => { rapports.liste().then(setCatalogue).catch(() => {}); }, []);
  useEffect(() => { setDimension(undefined); }, [code]);

  const requete = useMemo(() => ({
    debut: periode[0].format('YYYY-MM-DD'), fin: periode[1].format('YYYY-MM-DD'), ...(dimension ? { dimension } : {}),
  }), [periode, dimension]);

  useEffect(() => {
    setChargement(true);
    rapports.produire(code, requete)
      .then((d) => { setDonnees(d); setErreur(null); })
      .catch((e) => setErreur(messageErreur(e, 'Rapport indisponible.')))
      .finally(() => setChargement(false));
  }, [code, requete]);

  const exporter = () => {
    if (!donnees) return;
    const cols = donnees.tableau.colonnes.map((c) => ({ title: c.libelle, dataIndex: c.cle }));
    exporterTableur(`rapport-${code}-${requete.debut}-${requete.fin}`, cols, donnees.tableau.lignes);
  };

  return (
    <Space direction="vertical" size={16} style={{ width: '100%' }}>
      <Card>
        <EntetePage titre="Rapports et statistiques" code="ADM-RAP"
                    extra={<Space className="rs-non-imprime">
                      <Button icon={<DownloadOutlined />} onClick={exporter} disabled={!donnees}>Excel</Button>
                      <Button icon={<PrinterOutlined />} onClick={() => window.print()}>PDF / imprimer</Button>
                    </Space>} />
        <Space wrap className="rs-non-imprime">
          <Select style={{ width: 260 }} value={code} onChange={(v) => setParams({ rapport: v })}
                  options={catalogue.map((r) => ({ value: r.code, label: `${r.titre}${r.priorite === 'P2' ? ' (P2)' : ''}` }))} />
          <DatePicker.RangePicker value={periode} onChange={(v) => v && setPeriode(v)} format="DD/MM/YYYY" presets={RACCOURCIS} allowClear={false} />
          {donnees?.dimensions && (
            <Select style={{ width: 240 }} value={dimension || donnees.dimension} onChange={setDimension} options={donnees.dimensions} />
          )}
        </Space>
        {donnees && (
          <Typography.Paragraph type="secondary" style={{ marginTop: 12, marginBottom: 0 }}>
            {donnees.titre} du {date(donnees.periode.debut)} au {date(donnees.periode.fin)} — comparé au {date(donnees.precedente.debut)} → {date(donnees.precedente.fin)}
          </Typography.Paragraph>
        )}
      </Card>
      {erreur && <Alert type="error" showIcon message={erreur} />}
      {chargement && !donnees ? <Skeleton active /> : donnees && (
        <>
          <Synthese indicateurs={donnees.synthese} />
          {donnees.note && <Alert type="info" showIcon message={donnees.note} />}
          <Card size="small" title="Graphique" loading={chargement}><Graphique g={donnees.graphique} /></Card>
          <Card size="small" title="Détail"><TableauRapport t={donnees.tableau} /></Card>
          {donnees.tableau_secondaire && (
            <Card size="small" title={donnees.tableau_secondaire.titre}><TableauRapport t={donnees.tableau_secondaire} /></Card>
          )}
          <Typography.Text type="secondary" className="rs-non-imprime">Envoi programmé par e-mail (ex. chaque lundi au comité de direction) : à développer.</Typography.Text>
        </>
      )}
    </Space>
  );
}
