import { Button, Card, Select, Space, Typography } from 'antd';
import { useEffect, useState } from 'react';
import { api, CHEMINS } from '../../api/ressources';
import { useAuth } from '../../auth/AuthContext';
import { peutModifier } from '../../auth/droits';
import EntetePage from '../../components/EntetePage';
import { Proprietes, TiroirFiche } from '../../components/Fiche';
import ListeBackOffice from '../../components/ListeBackOffice';
import TagStatut, { libelle } from '../../components/TagStatut';
import useAction from '../../hooks/useAction';
import { dateHeure } from '../../utils/format';
import { CANAUX, optionsDe, PRIORITES, STATUTS_TICKET } from '../../utils/libelles';

function FicheTicket({ ticket, onFermer, onModifie }) {
  const { utilisateur } = useAuth();
  const ecriture = peutModifier(utilisateur, 'serviceClient');
  const { executer } = useAction();
  const [t, setT] = useState(ticket);
  useEffect(() => setT(ticket), [ticket]);
  const maj = async (donnees, succes) => {
    const r = await executer(() => api.modifier(CHEMINS.tickets, t.id, donnees), succes);
    if (r) { setT(r); onModifie(); }
  };
  return (
    <TiroirFiche ouvert={Boolean(ticket)} onFermer={onFermer} largeur={640}
                 titre={t && <Space>Ticket {t.numero}<TagStatut valeur={t.statut} dictionnaire={STATUTS_TICKET} /></Space>}
                 extra={t && ecriture && !t.agent && <Button type="primary" onClick={() => maj({ agent_id: utilisateur.id, statut: 'en_cours' }, 'Ticket pris en charge.')}>Prendre en charge</Button>}>
      {t && (
        <>
          <Proprietes colonnes={1} elements={[
            ['Demandeur', t.nom], ['Contact', t.contact], ['Canal', libelle(CANAUX, t.canal)], ['Motif', t.motif],
            ['Commande liée', t.commande], ['Reçu le', dateHeure(t.cree_le)], ['Satisfaction', t.satisfaction ? `${t.satisfaction} / 5` : null],
          ]} />
          <Typography.Title level={5}>Message</Typography.Title>
          <Typography.Paragraph style={{ whiteSpace: 'pre-line', background: '#fafafa', padding: 12, borderRadius: 6 }}>{t.message}</Typography.Paragraph>
          {ecriture && (
            <Space wrap>
              <span>Statut :</span>
              <Select style={{ width: 210 }} value={t.statut} options={optionsDe(STATUTS_TICKET)} onChange={(s) => maj({ statut: s }, 'Statut modifié.')} />
              <span>Priorité :</span>
              <Select style={{ width: 130 }} value={t.priorite} options={optionsDe(PRIORITES)} onChange={(p) => maj({ priorite: p }, 'Priorité modifiée.')} />
            </Space>
          )}
        </>
      )}
    </TiroirFiche>
  );
}

/** ADM-SAV-01..03 : tickets du service client (formulaire de contact, e-mail, WhatsApp, téléphone). */
export default function Tickets() {
  const [ouvert, setOuvert] = useState(null);
  const [version, setVersion] = useState(0);
  const colonnes = [
    { title: 'N°', dataIndex: 'numero', key: 'numero' },
    { title: 'Demandeur', dataIndex: 'nom', key: 'nom' }, { title: 'Motif', dataIndex: 'motif', key: 'motif' },
    { title: 'Canal', dataIndex: 'canal', key: 'canal', render: (c) => libelle(CANAUX, c) },
    { title: 'Priorité', dataIndex: 'priorite', key: 'priorite', render: (p) => <TagStatut valeur={p} dictionnaire={PRIORITES} /> },
    { title: 'Statut', dataIndex: 'statut', key: 'statut', render: (s) => <TagStatut valeur={s} dictionnaire={STATUTS_TICKET} />, exportValeur: (l) => libelle(STATUTS_TICKET, l.statut) },
    { title: 'Pris en charge', dataIndex: 'agent', key: 'agent', render: (a) => (a ? 'Oui' : '—') },
    { title: 'Reçu le', dataIndex: 'cree_le', key: 'cree_le', render: dateHeure },
  ];
  return (
    <Card>
      <EntetePage titre="Tickets" code="ADM-SAV-01" sousTitre="Demandes reçues par le formulaire de contact et les autres canaux" />
      <ListeBackOffice identifiant="tickets" chemin={CHEMINS.tickets} colonnes={colonnes} version={version}
                       rechercheIndice="N°, contact, nom, message" onClicLigne={setOuvert}
                       filtres={[{ nom: 'statut', libelle: 'Statut', options: optionsDe(STATUTS_TICKET) },
                         { nom: 'priorite', libelle: 'Priorité', options: optionsDe(PRIORITES) },
                         { nom: 'canal', libelle: 'Canal', options: optionsDe(CANAUX) }]} />
      <FicheTicket ticket={ouvert} onFermer={() => setOuvert(null)} onModifie={() => setVersion((x) => x + 1)} />
    </Card>
  );
}
