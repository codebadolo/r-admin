import { ArrowDownOutlined, ArrowUpOutlined, MinusOutlined } from '@ant-design/icons';
import { Card, Space, Statistic, Tooltip, Typography } from 'antd';
import { formaterValeur } from '../../utils/format';

const LIBELLES_COMPARAISON = { j1: 'J-1', s1: 'S-1', m1: 'M-1' };
const INFOBULLES = {
  j1: 'Hier, même tranche horaire',
  s1: 'Même jour la semaine dernière, même tranche horaire',
  m1: 'Même jour le mois dernier, même tranche horaire',
};

function Variation({ cle, comparaison, unite }) {
  const v = comparaison?.variation;
  let couleur = '#8c8c8c';
  let Icone = MinusOutlined;
  if (v > 0) { couleur = '#389e0d'; Icone = ArrowUpOutlined; }
  if (v < 0) { couleur = '#cf1322'; Icone = ArrowDownOutlined; }
  return (
    <Tooltip title={`${INFOBULLES[cle]} : ${formaterValeur(comparaison?.valeur, unite)}`}>
      <Typography.Text style={{ color: couleur, fontSize: 12, whiteSpace: 'nowrap' }}>
        {LIBELLES_COMPARAISON[cle]} <Icone /> {v === null || v === undefined ? '—' : `${v > 0 ? '+' : ''}${v.toLocaleString('fr-FR')} %`}
      </Typography.Text>
    </Tooltip>
  );
}

/** ADM-TB-01 : un indicateur du jour avec comparaison J-1, S-1, M-1. */
export default function CarteIndicateur({ indicateur }) {
  const { libelle, valeur, unite, comparaisons } = indicateur;
  const nonMesure = valeur === null || valeur === undefined;
  return (
    <Card size="small" style={{ height: '100%' }}>
      <Statistic
        title={libelle}
        value={nonMesure ? '—' : valeur}
        formatter={(v) => (nonMesure ? '—' : <span className="rs-nombre-fcfa">{formaterValeur(v, unite)}</span>)}
        valueStyle={{ fontSize: 22 }}
      />
      {nonMesure ? (
        <Typography.Text type="secondary" style={{ fontSize: 12 }}>Non mesuré (suivi d'audience à brancher)</Typography.Text>
      ) : (
        <Space size={10} wrap>
          {Object.keys(LIBELLES_COMPARAISON).map((cle) => (
            <Variation key={cle} cle={cle} comparaison={comparaisons?.[cle]} unite={unite} />
          ))}
        </Space>
      )}
    </Card>
  );
}
