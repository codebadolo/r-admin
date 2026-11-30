import { Result, Spin } from 'antd';
import { Navigate, useLocation } from 'react-router-dom';
import { peutVoir } from './droits';
import { useAuth } from './AuthContext';

/** Exige une session personnel ; si `rubrique` est fourni, vérifie aussi la matrice des droits. */
export default function RouteProtegee({ rubrique, children }) {
  const { utilisateur, chargement } = useAuth();
  const location = useLocation();

  if (chargement) {
    return <div style={{ display: 'grid', placeItems: 'center', height: '100vh' }}><Spin size="large" /></div>;
  }
  if (!utilisateur) return <Navigate to="/connexion" replace state={{ depuis: location.pathname + location.search }} />;
  if (rubrique && !peutVoir(utilisateur, rubrique)) {
    return <Result status="403" title="Accès non autorisé" subTitle="Votre rôle ne donne pas accès à cette rubrique." />;
  }
  return children;
}
