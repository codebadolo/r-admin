import { useEffect, useState } from 'react';
import { lister } from '../api/ressources';

const cache = new Map();

/**
 * Options de liste déroulante chargées depuis un endpoint (mises en cache pour la session).
 * `etiquette` : nom du champ ou fonction (ligne) => libellé.
 */
export default function useOptions(chemin, etiquette = 'nom', valeur = 'id', params = { par_page: 100 }) {
  const cle = `${chemin}?${JSON.stringify(params)}`;
  const [options, setOptions] = useState(() => cache.get(cle) || []);
  useEffect(() => {
    if (!chemin || cache.has(cle)) return;
    let actif = true;
    lister(chemin, params).then((d) => {
      const lignes = d.results ?? d;
      const o = lignes.map((l) => ({
        value: l[valeur], label: typeof etiquette === 'function' ? etiquette(l) : l[etiquette], ligne: l,
      }));
      cache.set(cle, o);
      if (actif) setOptions(o);
    }).catch(() => {});
    return () => { actif = false; };
  }, [cle]); // eslint-disable-line react-hooks/exhaustive-deps
  return options;
}

export const viderCacheOptions = () => cache.clear();

export const libelleOption = (options, v) => options.find((o) => o.value === v)?.label ?? (v ?? '—');
