import { Card, Col, Empty, Row, Table } from 'antd';
import dayjs from 'dayjs';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { fcfa, fcfaCourt, nombre } from '../../utils/format';

export const COULEURS = { volume: '#1677ff', commissions: '#f57c00' };
const PALETTE = ['#1677ff', '#f57c00', '#13a8a8', '#722ed1', '#eb2f96', '#52c41a', '#faad14', '#8c8c8c'];
const HAUTEUR = 280;

const infobulleFcfa = (v, nom) => [fcfa(v), nom];

function Vide({ donnees, children }) {
  return donnees?.length ? children : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Pas de ventes sur la période" />;
}

function BarresHorizontales({ donnees, cle = 'nom', valeur = 'montant', couleur = COULEURS.volume }) {
  return (
    <Vide donnees={donnees}>
      <ResponsiveContainer width="100%" height={HAUTEUR}>
        <BarChart data={donnees} layout="vertical" margin={{ left: 8, right: 16 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} />
          <XAxis type="number" tickFormatter={fcfaCourt} />
          <YAxis type="category" dataKey={cle} width={130} tick={{ fontSize: 12 }}
                 tickFormatter={(t) => (t && t.length > 20 ? `${t.slice(0, 19)}…` : t || 'Non renseigné')} />
          <Tooltip formatter={infobulleFcfa} />
          <Bar dataKey={valeur} name="Montant TTC" fill={couleur} radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </Vide>
  );
}

/** ADM-TB-03 : ventes et commissions, catégories, vendeurs, produits, moyens de paiement, villes. */
export default function Graphiques({ graphiques }) {
  const g = graphiques || {};
  const evolution = (g.evolution || []).map((j) => ({ ...j, libelle: dayjs(j.date).format('DD/MM') }));

  return (
    <Row gutter={[16, 16]}>
      <Col span={24}>
        <Card size="small" title={`Évolution des ventes et commissions (${g.periode?.jours || 30} jours)`}>
          <ResponsiveContainer width="100%" height={HAUTEUR}>
            <AreaChart data={evolution} margin={{ left: 8, right: 16 }}>
              <defs>
                <linearGradient id="degradeVolume" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={COULEURS.volume} stopOpacity={0.3} />
                  <stop offset="100%" stopColor={COULEURS.volume} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="libelle" tick={{ fontSize: 12 }} minTickGap={16} />
              <YAxis tickFormatter={fcfaCourt} width={60} />
              <Tooltip formatter={infobulleFcfa} labelFormatter={(l, p) => (p?.[0] ? dayjs(p[0].payload.date).format('dddd D MMMM') : l)} />
              <Legend />
              <Area type="monotone" dataKey="volume" name="Volume d'affaires" stroke={COULEURS.volume} strokeWidth={2}
                    fill="url(#degradeVolume)" />
              <Area type="monotone" dataKey="commissions" name="Commissions" stroke={COULEURS.commissions} strokeWidth={2}
                    fill="none" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>
      </Col>

      <Col xs={24} xl={12}>
        <Card size="small" title="Répartition par catégorie">
          <BarresHorizontales donnees={g.categories} />
        </Card>
      </Col>
      <Col xs={24} xl={12}>
        <Card size="small" title="Top vendeurs">
          <BarresHorizontales donnees={g.top_vendeurs} couleur="#13a8a8" />
        </Card>
      </Col>

      <Col xs={24} xl={12}>
        <Card size="small" title="Top produits">
          <Table size="small" rowKey="produit_id" pagination={false} dataSource={g.top_produits || []}
                 locale={{ emptyText: 'Pas de ventes sur la période' }}
                 columns={[
                   { title: 'Produit', dataIndex: 'nom', ellipsis: true },
                   { title: 'Qté', dataIndex: 'quantite', align: 'right', width: 70, render: nombre },
                   { title: 'Montant TTC', dataIndex: 'montant', align: 'right', width: 150, render: fcfa },
                 ]} />
        </Card>
      </Col>
      <Col xs={24} md={12} xl={6}>
        <Card size="small" title="Moyens de paiement">
          <Vide donnees={g.moyens_paiement}>
            <ResponsiveContainer width="100%" height={HAUTEUR}>
              <PieChart>
                <Pie data={g.moyens_paiement} dataKey="montant" nameKey="libelle" innerRadius={55} outerRadius={90} paddingAngle={2}>
                  {(g.moyens_paiement || []).map((m, i) => <Cell key={m.moyen} fill={PALETTE[i % PALETTE.length]} />)}
                </Pie>
                <Tooltip formatter={infobulleFcfa} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </Vide>
        </Card>
      </Col>
      <Col xs={24} md={12} xl={6}>
        <Card size="small" title="Villes de livraison">
          <BarresHorizontales donnees={g.villes} cle="ville" couleur="#722ed1" />
        </Card>
      </Col>
    </Row>
  );
}
