import * as XLSX from 'xlsx';

/**
 * Export tableur des lignes affichées (CDC §5 : « export tableur » sur toutes les listes).
 * `colonnes` : [{ title, dataIndex, exportValeur?(ligne) }]
 */
export function exporterTableur(nomFichier, colonnes, lignes) {
  const entetes = colonnes.map((c) => (typeof c.title === 'string' ? c.title : c.key || c.dataIndex));
  const donnees = lignes.map((ligne) =>
    colonnes.map((c) => {
      if (c.exportValeur) return c.exportValeur(ligne);
      const chemin = Array.isArray(c.dataIndex) ? c.dataIndex : [c.dataIndex];
      const v = chemin.reduce((o, k) => (o == null ? o : o[k]), ligne);
      return v !== null && typeof v === 'object' ? JSON.stringify(v) : v;
    })
  );
  const feuille = XLSX.utils.aoa_to_sheet([entetes, ...donnees]);
  const classeur = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(classeur, feuille, 'Export');
  const horodatage = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
  XLSX.writeFile(classeur, `${nomFichier}_${horodatage}.xlsx`);
}
