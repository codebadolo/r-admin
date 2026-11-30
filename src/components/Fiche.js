import { Descriptions, Drawer, Skeleton } from 'antd';

/** Tiroir de détail standard. */
export function TiroirFiche({ ouvert, titre, onFermer, chargement, extra, children, largeur = 820 }) {
  return (
    <Drawer open={ouvert} title={titre} onClose={onFermer} width={largeur} extra={extra} destroyOnHidden>
      {chargement ? <Skeleton active paragraph={{ rows: 8 }} /> : children}
    </Drawer>
  );
}

/** Bloc de propriétés : elements = [[libellé, valeur], …] ; les valeurs vides affichent « — ». */
export function Proprietes({ elements, colonnes = 2, titre }) {
  return (
    <Descriptions size="small" bordered column={{ xs: 1, md: colonnes }} title={titre} style={{ marginBottom: 16 }}
                  items={elements.filter(Boolean).map(([libelle, valeur], i) => ({
                    key: i, label: libelle, children: valeur === null || valeur === undefined || valeur === '' ? '—' : valeur,
                  }))} />
  );
}
