import { PlusOutlined } from '@ant-design/icons';
import { Button, Popconfirm } from 'antd';
import { useState } from 'react';
import { api } from '../api/ressources';
import useAction from '../hooks/useAction';
import { viderCacheOptions } from '../hooks/useOptions';
import BoutonsLigne from './BoutonsLigne';
import FormulaireModal from './FormulaireModal';
import ListeBackOffice from './ListeBackOffice';

/**
 * Liste avec création / modification / suppression via un formulaire décrit par `champs`.
 * `cle` : champ utilisé dans l'URL de détail (id, slug, cle…).
 */
export default function TableEditable({
  identifiant, chemin, colonnes, champs, ecriture, cle = 'id', nouvelle = {}, suppression = false, titre = 'élément',
  filtres, parametresFixes, rechercheIndice, avantEnvoi = (v) => v, actionsLigne, creation = true, onClicLigne, preparer = (l) => l,
}) {
  const { executer } = useAction();
  const [edition, setEdition] = useState(null);
  const [version, setVersion] = useState(0);
  const fin = () => { viderCacheOptions(); setVersion((x) => x + 1); };

  const cols = [...colonnes, ecriture && {
    title: '', key: '_actions', render: (_, l) => (
      <span onClick={(e) => e.stopPropagation()} style={{ whiteSpace: 'nowrap' }}>
        <BoutonsLigne actions={[{ libelle: 'Modifier', onClick: () => setEdition(preparer(l)) }, ...(actionsLigne ? actionsLigne(l, fin) : [])]} />
        {suppression && (
          <Popconfirm title={`Supprimer cet ${titre} ?`} okText="Supprimer" cancelText="Annuler" okButtonProps={{ danger: true }}
                      onConfirm={async () => { if (await executer(() => api.supprimer(chemin, l[cle]), 'Supprimé.')) fin(); }}>
            <Button size="small" danger style={{ marginLeft: 4 }}>Supprimer</Button>
          </Popconfirm>
        )}
      </span>
    ),
  }].filter(Boolean);

  return (
    <>
      <ListeBackOffice identifiant={identifiant} chemin={chemin} colonnes={cols} version={version} filtres={filtres}
                       parametresFixes={parametresFixes} rechercheIndice={rechercheIndice} onClicLigne={onClicLigne}
                       rowKey={cle === 'id' ? 'id' : cle}
                       extra={ecriture && creation && <Button type="primary" icon={<PlusOutlined />} onClick={() => setEdition({ ...nouvelle })}>Ajouter</Button>} />
      <FormulaireModal ouvert={Boolean(edition)} titre={edition?.[cle] ? `Modifier ${titre}` : `Nouvel ${titre}`} champs={champs}
                       valeursInitiales={edition} onFermer={() => setEdition(null)}
                       onValider={async (v) => {
                         const donnees = avantEnvoi(v, edition);
                         const r = await executer(() => (edition[cle] ? api.modifier(chemin, edition[cle], donnees) : api.creer(chemin, donnees)), 'Enregistré.');
                         if (r) fin();
                         return r;
                       }} />
    </>
  );
}
