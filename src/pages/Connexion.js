import { LockOutlined, SafetyOutlined, UserOutlined } from '@ant-design/icons';
import { Alert, Button, Card, Form, Input, Typography } from 'antd';
import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { messageErreur } from '../api/client';
import { useAuth } from '../auth/AuthContext';

/**
 * Connexion du personnel RohStore (e-mail ou téléphone + mot de passe), puis, si le serveur l'exige
 * (double authentification activée en production), code de vérification reçu par e-mail ou SMS.
 */
export default function Connexion() {
  const { utilisateur, connexion } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [erreur, setErreur] = useState(null);
  const [envoi, setEnvoi] = useState(false);
  // Étape 2 : identifiants gardés en mémoire le temps de saisir le code
  const [verification, setVerification] = useState(null);

  if (utilisateur) return <Navigate to="/" replace />;

  const essayer = async (identifiant, motDePasse, code) => {
    setEnvoi(true);
    setErreur(null);
    try {
      const r = await connexion(identifiant, motDePasse, code);
      if (r?.double_authentification) {
        setVerification({ identifiant, motDePasse, canal: r.canal, destination: r.destination, codeDev: r.code_dev });
        return;
      }
      navigate(location.state?.depuis || '/', { replace: true });
    } catch (e) {
      setErreur(e.response ? messageErreur(e, 'Connexion impossible.') : e.message);
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#001529', padding: 16 }}>
      <Card style={{ width: '100%', maxWidth: 400 }}>
        <Typography.Title level={3} style={{ marginBottom: 4 }}>RohStore · Back-office</Typography.Title>
        <Typography.Paragraph type="secondary">Espace réservé à l'équipe RohStore.</Typography.Paragraph>
        {erreur && <Alert type="error" showIcon message={erreur} style={{ marginBottom: 16 }} />}
        {!verification ? (
          <Form layout="vertical" onFinish={({ identifiant, mot_de_passe }) => essayer(identifiant.trim(), mot_de_passe)} requiredMark={false}>
            <Form.Item name="identifiant" label="E-mail ou téléphone" rules={[{ required: true, message: 'Saisissez votre identifiant.' }]}>
              <Input prefix={<UserOutlined />} autoComplete="username" autoFocus />
            </Form.Item>
            <Form.Item name="mot_de_passe" label="Mot de passe" rules={[{ required: true, message: 'Saisissez votre mot de passe.' }]}>
              <Input.Password prefix={<LockOutlined />} autoComplete="current-password" />
            </Form.Item>
            <Button type="primary" htmlType="submit" block loading={envoi}>Se connecter</Button>
          </Form>
        ) : (
          <Form layout="vertical" onFinish={({ code }) => essayer(verification.identifiant, verification.motDePasse, code.trim())} requiredMark={false}>
            <Alert type="info" showIcon style={{ marginBottom: 16 }}
              message={`Code de vérification envoyé par ${verification.canal === 'email' ? 'e-mail' : 'SMS'} à ${verification.destination}.`}
              description={verification.codeDev ? `Code de test (aucun e-mail envoyé) : ${verification.codeDev}` : undefined} />
            <Form.Item name="code" label="Code de vérification" rules={[{ required: true, message: 'Saisissez le code reçu.' }]}>
              <Input prefix={<SafetyOutlined />} inputMode="numeric" autoComplete="one-time-code" maxLength={6} autoFocus />
            </Form.Item>
            <Button type="primary" htmlType="submit" block loading={envoi}>Valider</Button>
            <Button type="link" block disabled={envoi}
              onClick={() => essayer(verification.identifiant, verification.motDePasse)}>Renvoyer un code</Button>
            <Button type="link" block disabled={envoi} onClick={() => { setVerification(null); setErreur(null); }}>
              Changer d'identifiant
            </Button>
          </Form>
        )}
      </Card>
    </div>
  );
}
