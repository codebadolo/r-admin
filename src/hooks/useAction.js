import { App } from 'antd';
import { useCallback, useState } from 'react';
import { messageErreur } from '../api/client';

/**
 * Exécute une action back-office avec message de succès / d'erreur.
 * `executer(fn, succes)` renvoie le résultat de fn, ou undefined en cas d'erreur (déjà affichée).
 */
export default function useAction() {
  const { message } = App.useApp();
  const [enCours, setEnCours] = useState(false);
  const executer = useCallback(async (fn, succes) => {
    setEnCours(true);
    try {
      const r = await fn();
      if (succes) message.success(succes);
      return r ?? true;
    } catch (e) {
      message.error(messageErreur(e));
      return undefined;
    } finally {
      setEnCours(false);
    }
  }, [message]);
  return { executer, enCours };
}
