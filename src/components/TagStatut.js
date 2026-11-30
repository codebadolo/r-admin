import { Tag } from 'antd';

/** Affiche un statut avec son libellé et sa couleur à partir d'un dictionnaire de libellés.js. */
export default function TagStatut({ valeur, dictionnaire }) {
  if (!valeur) return '—';
  const [libelle, couleur] = dictionnaire[valeur] || [valeur, 'default'];
  return <Tag color={couleur}>{libelle}</Tag>;
}

export const libelle = (dictionnaire, valeur) => (dictionnaire[valeur] || [valeur || ''])[0];
