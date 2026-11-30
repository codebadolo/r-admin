import dayjs from 'dayjs';

const fcfaFmt = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });

/** Montants en FCFA entiers (CDC : pas de centimes). */
export const fcfa = (v) => (v === null || v === undefined || v === '' ? '—' : `${fcfaFmt.format(v)} FCFA`);

/** Version courte pour les axes de graphiques : 1,2 M, 350 k. */
export function fcfaCourt(v) {
  const n = Number(v) || 0;
  if (Math.abs(n) >= 1e9) return `${(n / 1e9).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} Md`;
  if (Math.abs(n) >= 1e6) return `${(n / 1e6).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} M`;
  if (Math.abs(n) >= 1e3) return `${(n / 1e3).toLocaleString('fr-FR', { maximumFractionDigits: 0 })} k`;
  return String(n);
}

export const nombre = (v) => (v === null || v === undefined ? '—' : fcfaFmt.format(v));

export const dateHeure = (v) => (v ? dayjs(v).format('DD/MM/YYYY HH:mm') : '—');
export const date = (v) => (v ? dayjs(v).format('DD/MM/YYYY') : '—');

export function formaterValeur(valeur, unite) {
  if (valeur === null || valeur === undefined) return '—';
  if (unite === 'fcfa') return fcfa(valeur);
  if (unite === 'pourcentage') return `${Number(valeur).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} %`;
  return nombre(valeur);
}
