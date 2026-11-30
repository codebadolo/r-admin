import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { CLE_JETON } from '../api/client';
import { auth } from '../api/ressources';

const AuthContext = createContext(null);

export class AccesRefuse extends Error {}

export function AuthProvider({ children }) {
  const [utilisateur, setUtilisateur] = useState(null);
  const [chargement, setChargement] = useState(Boolean(localStorage.getItem(CLE_JETON)));

  const fermerSession = useCallback(() => {
    localStorage.removeItem(CLE_JETON);
    setUtilisateur(null);
  }, []);

  // Reprise de session au rechargement de la page
  useEffect(() => {
    if (!localStorage.getItem(CLE_JETON)) return;
    auth.moi()
      .then((u) => (u.is_staff ? setUtilisateur(u) : fermerSession()))
      .catch(fermerSession)
      .finally(() => setChargement(false));
  }, [fermerSession]);

  useEffect(() => {
    window.addEventListener('rohstore:session-expiree', fermerSession);
    return () => window.removeEventListener('rohstore:session-expiree', fermerSession);
  }, [fermerSession]);

  /**
   * Renvoie l'utilisateur connecté, ou { double_authentification, canal, destination } quand le serveur
   * demande le code de vérification : rappeler alors connexion(identifiant, motDePasse, code).
   */
  const connexion = async (identifiant, motDePasse, code2fa) => {
    const reponse = await auth.connexion(identifiant, motDePasse, code2fa);
    if (reponse.double_authentification) return reponse;
    const { token, utilisateur: u } = reponse;
    // CDC §5 : le back-office est réservé à l'équipe RohStore
    if (!u.is_staff) {
      localStorage.setItem(CLE_JETON, token);
      await auth.deconnexion().catch(() => {});
      localStorage.removeItem(CLE_JETON);
      throw new AccesRefuse("Ce compte n'a pas accès au back-office RohStore.");
    }
    localStorage.setItem(CLE_JETON, token);
    setUtilisateur(u);
    return u;
  };

  const deconnexion = async () => {
    await auth.deconnexion().catch(() => {});
    fermerSession();
  };

  return (
    <AuthContext.Provider value={{ utilisateur, chargement, connexion, deconnexion }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
