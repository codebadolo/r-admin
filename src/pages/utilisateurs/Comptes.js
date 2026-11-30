import { Card, Space, Table, Tag } from 'antd';
import { useState } from 'react';
import { api, CHEMINS } from '../../api/ressources';
import { useAuth } from '../../auth/AuthContext';
import { estAdmin, peutModifier, ROLES } from '../../auth/droits';
import EntetePage from '../../components/EntetePage';
import { Proprietes, TiroirFiche } from '../../components/Fiche';
import TableEditable from '../../components/TableEditable';
import useAction from '../../hooks/useAction';
import useOptions from '../../hooks/useOptions';
import { date, dateHeure, fcfa } from '../../utils/format';
import { optionsDe, SECTEURS } from '../../utils/libelles';

const OPTIONS_ROLES = Object.entries(ROLES).map(([value, label]) => ({ value, label }));
const etat = (a) => (a ? <Tag color="green">Actif</Tag> : <Tag color="red">Désactivé</Tag>);
const ACTIFS = [{ value: 'true', label: 'Actifs' }, { value: 'false', label: 'Désactivés' }];

function actionsCompte(executer) {
  return (l, fin) => [
    { libelle: l.is_active ? 'Désactiver' : 'Réactiver', danger: l.is_active,
      onClick: async () => { if (await executer(() => api.modifier(CHEMINS.utilisateurs, l.id, { is_active: !l.is_active }), l.is_active ? 'Compte désactivé.' : 'Compte réactivé.')) fin(); } },
    { libelle: 'Envoyer un code de réinitialisation',
      onClick: () => executer(() => api.action(CHEMINS.utilisateurs, l.id, 'envoyer-reinitialisation'), 'Code envoyé (jamais de mot de passe affiché).') },
  ];
}

/** ADM-USR-01 : comptes acheteurs. */
export function Acheteurs() {
  const { utilisateur } = useAuth();
  const { executer } = useAction();
  return (
    <Card>
      <EntetePage titre="Comptes acheteurs" code="ADM-USR-01" sousTitre="Recherche, désactivation, réinitialisation du mot de passe par code" />
      <TableEditable identifiant="acheteurs" chemin={CHEMINS.utilisateurs} parametresFixes={{ is_staff: 'false' }} ecriture={estAdmin(utilisateur)}
                     creation={false} titre="compte" rechercheIndice="E-mail, téléphone, nom" actionsLigne={actionsCompte(executer)}
                     filtres={[{ nom: 'is_active', libelle: 'État', options: ACTIFS }]}
                     colonnes={[
                       { title: 'Nom', key: 'nom', render: (_, u) => `${u.prenom} ${u.nom}`, exportValeur: (u) => `${u.prenom} ${u.nom}` },
                       { title: 'E-mail', dataIndex: 'email', key: 'email' }, { title: 'Téléphone', dataIndex: 'telephone', key: 'telephone' },
                       { title: 'Vérifié', key: 'v', render: (_, u) => <>{u.email_verifie && <Tag>E-mail</Tag>}{u.telephone_verifie && <Tag>Téléphone</Tag>}</> },
                       { title: 'Inscrit le', dataIndex: 'date_joined', key: 'date_joined', render: date },
                       { title: 'Dernière connexion', dataIndex: 'last_login', key: 'last_login', render: dateHeure },
                       { title: 'État', dataIndex: 'is_active', key: 'is_active', render: etat },
                     ]}
                     champs={[{ nom: 'prenom', libelle: 'Prénom' }, { nom: 'nom', libelle: 'Nom' }, { nom: 'email', libelle: 'E-mail', type: 'email' },
                       { nom: 'telephone', libelle: 'Téléphone' }]} />
    </Card>
  );
}

/** ADM-USR-03 : personnel de l'opérateur, rôles, désactivation immédiate. */
export function Personnel() {
  const { utilisateur } = useAuth();
  const { executer } = useAction();
  return (
    <Card>
      <EntetePage titre="Personnel RohStore" code="ADM-USR-03"
                  sousTitre="Le compte est créé sans mot de passe : la personne le définit avec le code de réinitialisation envoyé" />
      <TableEditable identifiant="personnel" chemin={CHEMINS.utilisateurs} parametresFixes={{ is_staff: 'true' }} ecriture={estAdmin(utilisateur)}
                     titre="membre du personnel" nouvelle={{ is_staff: true, is_active: true, roles_operateur: [] }}
                     avantEnvoi={(v) => ({ ...v, is_staff: true })} actionsLigne={actionsCompte(executer)}
                     filtres={[{ nom: 'is_active', libelle: 'État', options: ACTIFS }]}
                     colonnes={[
                       { title: 'Nom', key: 'nom', render: (_, u) => `${u.prenom} ${u.nom}`, exportValeur: (u) => `${u.prenom} ${u.nom}` },
                       { title: 'E-mail', dataIndex: 'email', key: 'email' },
                       { title: 'Rôles', dataIndex: 'roles', key: 'roles', render: (r) => (r?.length ? r.map((x) => <Tag key={x} color="blue">{ROLES[x] || x}</Tag>) : <Tag>Aucun</Tag>),
                         exportValeur: (u) => (u.roles || []).map((x) => ROLES[x] || x).join(', ') },
                       { title: 'Dernière connexion', dataIndex: 'last_login', key: 'last_login', render: dateHeure },
                       { title: 'État', dataIndex: 'is_active', key: 'is_active', render: etat },
                     ]}
                     champs={[{ nom: 'prenom', libelle: 'Prénom', requis: true }, { nom: 'nom', libelle: 'Nom', requis: true },
                       { nom: 'email', libelle: 'E-mail professionnel', type: 'email', requis: true }, { nom: 'telephone', libelle: 'Téléphone' },
                       { nom: 'roles_operateur', libelle: 'Rôles', type: 'multiple', options: OPTIONS_ROLES, aide: 'ADM-USR-04 : rôles prédéfinis du CDC' }]}
                     preparer={(u) => ({ ...u, roles_operateur: u.roles })} />
    </Card>
  );
}

function FicheEntreprise({ e, onFermer }) {
  return (
    <TiroirFiche ouvert={Boolean(e)} onFermer={onFermer} titre={e?.raison_sociale} largeur={720}>
      {e && (
        <>
          <Proprietes elements={[
            ['Secteur', SECTEURS[e.secteur]?.[0]], ['RCCM', e.rccm], ['IFU', e.ifu], ['Ville', e.ville_nom], ['Téléphone', e.telephone],
            ['E-mail', e.email], ['Vérifiée', e.verifiee ? 'Oui' : 'Non'], ['Paiement à terme', e.paiement_a_terme ? 'Oui' : 'Non'],
            ['Plafond d\'encours', fcfa(e.plafond_encours)], ['Seuil d\'approbation', fcfa(e.seuil_approbation)],
            ['Commercial référent', e.commercial_referent_nom], ['Commandes', e.nb_commandes],
          ]} />
          <Table size="small" rowKey="id" pagination={false} dataSource={e.membres}
                 columns={[{ title: 'Membre', dataIndex: 'nom' }, { title: 'E-mail', dataIndex: 'email' }, { title: 'Rôle', dataIndex: 'role' },
                   { title: 'Actif', dataIndex: 'actif', render: (a) => (a ? 'Oui' : 'Non') }]} />
        </>
      )}
    </TiroirFiche>
  );
}

/** ADM-USR-02 : comptes entreprise, conditions particulières, badge « Entreprise vérifiée ». */
export function Entreprises() {
  const { utilisateur } = useAuth();
  const [ouverte, setOuverte] = useState(null);
  const commerciaux = useOptions(CHEMINS.personnel, (u) => `${u.prenom} ${u.nom}`, 'id', {});
  return (
    <Card>
      <EntetePage titre="Comptes entreprise" code="ADM-USR-02" />
      <TableEditable identifiant="entreprises" chemin={CHEMINS.entreprises} ecriture={peutModifier(utilisateur, 'utilisateurs') || utilisateur?.roles_operateur?.includes('commercial')}
                     creation={false} titre="compte entreprise" rechercheIndice="Raison sociale, RCCM, IFU" onClicLigne={setOuverte}
                     filtres={[{ nom: 'verifiee', libelle: 'Vérification', options: [{ value: 'true', label: 'Vérifiées' }, { value: 'false', label: 'Non vérifiées' }] },
                       { nom: 'secteur', libelle: 'Secteur', options: optionsDe(SECTEURS) }]}
                     colonnes={[
                       { title: 'Raison sociale', dataIndex: 'raison_sociale', key: 'raison_sociale' },
                       { title: 'Secteur', dataIndex: 'secteur', key: 'secteur', render: (s) => SECTEURS[s]?.[0] },
                       { title: 'IFU', dataIndex: 'ifu', key: 'ifu' }, { title: 'Membres', dataIndex: 'membres', key: 'm', render: (m) => m?.length || 0 },
                       { title: 'Commandes', dataIndex: 'nb_commandes', key: 'nb_commandes', align: 'right' },
                       { title: 'Conditions', key: 'c', render: (_, e) => (
                         <Space size={2}>{e.verifiee && <Tag color="green">Vérifiée</Tag>}{e.paiement_a_terme && <Tag color="blue">Paiement à terme</Tag>}</Space>) },
                       { title: 'Référent', dataIndex: 'commercial_referent_nom', key: 'ref' },
                     ]}
                     champs={[{ nom: 'verifiee', libelle: 'Badge « Entreprise vérifiée »', type: 'booleen' },
                       { nom: 'paiement_a_terme', libelle: 'Paiement à terme autorisé', type: 'booleen' },
                       { nom: 'plafond_encours', libelle: "Plafond d'encours", type: 'fcfa' },
                       { nom: 'commercial_referent', libelle: 'Commercial référent', type: 'select', options: commerciaux }]} />
      <FicheEntreprise e={ouverte} onFermer={() => setOuverte(null)} />
    </Card>
  );
}
