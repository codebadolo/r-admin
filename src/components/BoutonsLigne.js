import { Button, Space } from 'antd';

/** Boutons d'action dans une cellule de tableau (le clic ne déclenche pas l'ouverture de la ligne). */
export default function BoutonsLigne({ actions }) {
  return (
    <Space size={4} onClick={(e) => e.stopPropagation()}>
      {actions.filter(Boolean).map((a) => (
        <Button key={a.libelle} size="small" type={a.primaire ? 'primary' : 'default'} danger={a.danger}
                icon={a.icone} onClick={a.onClick} disabled={a.desactive}>{a.libelle}</Button>
      ))}
    </Space>
  );
}
