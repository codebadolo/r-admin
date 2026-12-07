import { Alert, Button, Card, Input, List, Modal, Radio, Space, Statistic, Tag, Typography } from 'antd';
import { useCallback, useEffect, useState } from 'react';
import { api, CHEMINS, telecharger } from '../../api/ressources';
import { useAuth } from '../../auth/AuthContext';
import { estAdmin, peutModifier } from '../../auth/droits';
import EntetePage from '../../components/EntetePage';
import { Proprietes, TiroirFiche } from '../../components/Fiche';
import FormulaireModal from '../../components/FormulaireModal';
import ListeBackOffice from '../../components/ListeBackOffice';
import TagStatut, { libelle } from '../../components/TagStatut';
import useAction from '../../hooks/useAction';
import { date, dateHeure } from '../../utils/format';
import { optionsDe } from '../../utils/libelles';

const TYPES = {
  acces: ['Accès (copie des données)', 'blue'], rectification: ['Rectification', 'cyan'],
  suppression: ['Suppression du compte', 'red'], opposition: ['Opposition', 'purple'],
};
const STATUTS = { recue: ['Reçue', 'blue'], en_cours: ['En cours', 'processing'], traitee: ['Traitée', 'green'], refusee: ['Refusée', 'default'] };
const CANAUX = {
  espace_client: ['Espace client'], email: ['E-mail'], telephone: ['Téléphone'], courrier: ['Courrier'], guichet: ['Guichet'],
};
const ouverte = (d) => ['recue', 'en_cours'].includes(d.statut);

function FicheDemande({ demande, onFermer, onModifie }) {
  const { utilisateur } = useAuth();
  const ecriture = peutModifier(utilisateur, 'donneesPersonnelles');
  const admin = estAdmin(utilisateur);
  const { executer } = useAction();
  const [d, setD] = useState(demande);
  const [obstacles, setObstacles] = useState(null);
  const [cloture, setCloture] = useState(null);
  useEffect(() => { setD(demande); setObstacles(null); setCloture(null); }, [demande]);

  const agir = async (nom, donnees, succes) => {
    const r = await executer(() => api.action(CHEMINS.demandesDonnees, d.id, nom, donnees), succes);
    if (r) { setD(r); onModifie(); }
    return r;
  };
  const verifier = () => api.get(`${CHEMINS.demandesDonnees}${d.id}/obstacles/`).then((r) => setObstacles(r.obstacles));
  const anonymiser = () => Modal.confirm({
    title: 'Anonymiser ce compte ?',
    content: 'Nom, e-mail, téléphone, photo, adresses, favoris, alertes et newsletter sont effacés ; la personne ne pourra plus se connecter. '
      + 'Les commandes, factures, paiements et réclamations sont conservés (obligations légales). Action définitive.',
    okText: 'Anonymiser', okButtonProps: { danger: true }, cancelText: 'Annuler',
    onOk: () => agir('anonymiser', {}, 'Compte anonymisé.'),
  });

  return (
    <TiroirFiche ouvert={Boolean(demande)} onFermer={onFermer} largeur={680}
                 titre={d && <Space>Demande {d.numero}<TagStatut valeur={d.statut} dictionnaire={STATUTS} /></Space>}
                 extra={d && ecriture && d.statut === 'recue' && <Button type="primary" onClick={() => agir('prendre-en-charge', {}, 'Demande prise en charge.')}>Prendre en charge</Button>}>
      {d && (
        <>
          {d.en_retard && <Alert type="error" showIcon style={{ marginBottom: 12 }} message={`Délai légal dépassé depuis le ${date(d.echeance)}.`} />}
          <Proprietes colonnes={1} elements={[
            ['Type', libelle(TYPES, d.type)], ['Compte', d.utilisateur_nom || 'Aucun compte rattaché'], ['Contact', d.contact],
            ['Canal', libelle(CANAUX, d.canal)], ['Reçue le', dateHeure(d.cree_le)], ['Échéance', date(d.echeance)],
            ['Traitée par', d.agent_nom], ['Close le', d.traitee_le && dateHeure(d.traitee_le)],
            ['Compte anonymisé', d.anonymise ? 'Oui' : null],
          ]} />
          {d.message && (<><Typography.Title level={5}>Message</Typography.Title>
            <Typography.Paragraph style={{ whiteSpace: 'pre-line', background: '#fafafa', padding: 12, borderRadius: 6 }}>{d.message}</Typography.Paragraph></>)}
          {d.reponse && (<><Typography.Title level={5}>Réponse envoyée</Typography.Title>
            <Typography.Paragraph style={{ whiteSpace: 'pre-line' }}>{d.reponse}</Typography.Paragraph></>)}

          {ouverte(d) && ecriture && (
            <>
              <Typography.Title level={5}>Traitement</Typography.Title>
              {!admin && <Typography.Paragraph type="secondary">L'export des données et l'anonymisation sont réservés à l'administrateur.</Typography.Paragraph>}
              <Space wrap style={{ marginBottom: 12 }}>
                {admin && d.utilisateur && (
                  <Button onClick={() => executer(() => telecharger(`${CHEMINS.demandesDonnees}${d.id}/export/`, {}, `donnees-${d.numero}.json`), 'Export téléchargé (journalisé).')}>
                    Télécharger les données (JSON)
                  </Button>)}
                {admin && d.type === 'suppression' && d.utilisateur && !d.anonymise && (
                  <>
                    <Button onClick={verifier}>Vérifier si l'anonymisation est possible</Button>
                    <Button danger onClick={anonymiser}>Anonymiser le compte</Button>
                  </>)}
                <Button type="primary" onClick={() => setCloture({ statut: 'traitee', reponse: '' })}>Clôturer…</Button>
              </Space>
              {obstacles && (obstacles.length
                ? <Alert type="warning" showIcon message="À régler avant l'anonymisation" description={<List size="small" dataSource={obstacles} renderItem={(o) => <List.Item>{o}</List.Item>} />} />
                : <Alert type="success" showIcon message="Aucun obstacle : le compte peut être anonymisé." />)}
              {cloture && (
                <Card size="small" style={{ marginTop: 12 }}>
                  <Radio.Group value={cloture.statut} onChange={(e) => setCloture({ ...cloture, statut: e.target.value })} style={{ marginBottom: 8 }}>
                    <Radio value="traitee">Traitée</Radio><Radio value="refusee">Refusée</Radio>
                  </Radio.Group>
                  <Input.TextArea rows={4} value={cloture.reponse} onChange={(e) => setCloture({ ...cloture, reponse: e.target.value })}
                                  placeholder="Réponse envoyée à la personne (obligatoire ; motif en cas de refus). Ex. : votre compte a été anonymisé ; vos factures sont conservées 10 ans conformément à la loi." />
                  <Space style={{ marginTop: 8 }}>
                    <Button type="primary" disabled={!cloture.reponse.trim()}
                            onClick={async () => { if (await agir('cloturer', cloture, 'Demande close, réponse envoyée.')) setCloture(null); }}>
                      Clôturer et envoyer la réponse
                    </Button>
                    <Button onClick={() => setCloture(null)}>Annuler</Button>
                  </Space>
                </Card>)}
            </>
          )}
        </>
      )}
    </TiroirFiche>
  );
}

/** ADM-USR-07 : file des demandes d'accès, de rectification, de suppression et d'opposition (loi n° 001-2021/AN). */
export default function DonneesPersonnelles() {
  const { utilisateur } = useAuth();
  const ecriture = peutModifier(utilisateur, 'donneesPersonnelles');
  const { executer } = useAction();
  const [ouvert, setOuvert] = useState(null);
  const [version, setVersion] = useState(0);
  const [compteurs, setCompteurs] = useState(null);
  const [saisie, setSaisie] = useState(false);
  const rafraichir = () => setVersion((x) => x + 1);

  const charger = useCallback(() => {
    api.get(CHEMINS.demandesDonnees, { par_page: 1 }).then((r) => setCompteurs(r.compteurs)).catch(() => setCompteurs(null));
  }, []);
  useEffect(() => { charger(); }, [charger, version]);

  const colonnes = [
    { title: 'N°', dataIndex: 'numero', key: 'numero' },
    { title: 'Type', dataIndex: 'type', key: 'type', render: (t) => <TagStatut valeur={t} dictionnaire={TYPES} />, exportValeur: (l) => libelle(TYPES, l.type) },
    { title: 'Personne', key: 'personne', render: (_, l) => l.utilisateur_nom || l.contact, exportValeur: (l) => l.utilisateur_nom || l.contact },
    { title: 'Canal', dataIndex: 'canal', key: 'canal', render: (c) => libelle(CANAUX, c) },
    { title: 'Reçue le', dataIndex: 'cree_le', key: 'cree_le', render: dateHeure },
    { title: 'Échéance', dataIndex: 'echeance', key: 'echeance', render: (e, l) => (l.en_retard ? <Tag color="red">{date(e)} — en retard</Tag> : date(e)) },
    { title: 'Statut', dataIndex: 'statut', key: 'statut', render: (s) => <TagStatut valeur={s} dictionnaire={STATUTS} />, exportValeur: (l) => libelle(STATUTS, l.statut) },
    { title: 'Traitée par', dataIndex: 'agent_nom', key: 'agent_nom' },
  ];

  return (
    <Card>
      <EntetePage titre="Données personnelles" code="ADM-USR-07"
                  sousTitre="Demandes d'accès, de rectification, de suppression et d'opposition, avec leur délai légal de réponse" />
      <Space size={32} style={{ marginBottom: 16 }}>
        <Statistic title="Demandes ouvertes" value={compteurs?.ouvertes ?? '—'} />
        <Statistic title="En retard" value={compteurs?.en_retard ?? '—'} valueStyle={compteurs?.en_retard ? { color: '#cf1322' } : undefined} />
      </Space>
      <ListeBackOffice identifiant="demandes-donnees" chemin={CHEMINS.demandesDonnees} colonnes={colonnes} version={version}
                       rechercheIndice="N°, e-mail, téléphone, nom" onClicLigne={setOuvert} filtresInitiaux={{ ouvertes: 'true' }}
                       filtres={[{ nom: 'ouvertes', libelle: 'File', options: [{ value: 'true', label: 'À traiter' }] },
                         { nom: 'statut', libelle: 'Statut', options: optionsDe(STATUTS) },
                         { nom: 'type', libelle: 'Type', options: optionsDe(TYPES) }]}
                       extra={ecriture && <Button onClick={() => setSaisie(true)}>Enregistrer une demande reçue…</Button>} />
      <FicheDemande demande={ouvert} onFermer={() => setOuvert(null)} onModifie={rafraichir} />
      <FormulaireModal ouvert={saisie} titre="Demande reçue hors de l'espace client" onFermer={() => setSaisie(false)}
                       valeursInitiales={{ type: 'acces', canal: 'email' }}
                       champs={[
                         { nom: 'type', libelle: 'Type', type: 'select', requis: true, options: optionsDe(TYPES) },
                         { nom: 'canal', libelle: 'Reçue par', type: 'select', requis: true, options: optionsDe(CANAUX).filter((o) => o.value !== 'espace_client') },
                         { nom: 'contact', libelle: 'E-mail ou téléphone de la personne', requis: true },
                         { nom: 'message', libelle: 'Contenu de la demande', type: 'zone' },
                       ]}
                       onValider={async (v) => {
                         const r = await executer(() => api.creer(CHEMINS.demandesDonnees, v), 'Demande enregistrée.');
                         if (r) { setSaisie(false); rafraichir(); }
                         return r;
                       }} />
    </Card>
  );
}
