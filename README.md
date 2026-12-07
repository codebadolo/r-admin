# RohStore — back-office opérateur (r-admin)

Back-office React (antd 5) de la marketplace RohStore, conforme au **CDC v0.3, §5** et à la matrice des droits (annexe A).
Il consomme l'API `r-backend` (espace `/api/admin/`). Ancienne version : branche `main` du dépôt et dossier
`../r-admin_sauvegarde_2026-11-22/`.

## Lancer

```bash
npm install
npm start            # http://localhost:3100 — API attendue sur REACT_APP_API_URL (.env, défaut http://127.0.0.1:8004/api)
npm test             # tests (matrice des droits)
```

Côté backend : `python manage.py runserver 8004` puis `python manage.py seed_demo` (comptes `admin@rohstore.bf`,
`comptable@rohstore.bf`, `service_client@rohstore.bf`… — mot de passe affiché par la commande).

## Organisation

| Dossier | Rôle |
|---|---|
| `src/api/` | client axios (jeton, 401 → déconnexion), endpoints |
| `src/auth/` | session personnel, `droits.js` = rubriques × rôles (annexe A), garde de route |
| `src/layout/` | menu filtré par rôle (ordre du CDC §5), cloche de notifications |
| `src/components/ListeBackOffice.js` | liste standard §5 : recherche, filtres, tri, colonnes, sélection multiple, export tableur, filtres favoris |
| `src/pages/` | écrans par rubrique |

## Données de démonstration

```bash
python manage.py seed_demo       # catalogue, vendeurs, comptes du personnel
python manage.py seed_activite   # ~45 jours d’activité (180 commandes, réclamations, tickets, avis, devis) + fiches détaillées
python manage.py enrichir_catalogue  # seul : fiches au format distributeur (caractéristiques groupées, titres, points forts)
```
Comptes (mot de passe « Demo2026rohstore ») : `admin@`, `comptable@`, `service_client@`, `catalogue@`, `commercial@`,
`gestionnaire_vendeurs@`, `moderateur@`, `logistique@`, `marketing@`, `lecture@rohstore.bf`.

## Tests

```bash
npm test                                            # matrice des droits
RS_JETON=<jeton admin> npx react-scripts test ecrans.fumee   # rend les 35 écrans contre l'API réelle
```

## Avancement (CDC §5)

| Rubrique | Écran | Actions |
|---|---|---|
| ADM-TB | Tableau de bord | indicateurs J-1/S-1/M-1, file d'actions par rôle, graphiques, alertes |
| ADM-VEN | Vendeurs, candidatures | fiche (profil, candidature, documents, comptes, équipe, compte financier) ; prise en charge, décision, statut, avertissement, validation documents/comptes |
| ADM-REF | Fiches, catégories, marques, types/caractéristiques, recherche | création de fiche avec caractéristiques, édition, arborescence, synonymes, redirections, termes interdits |
| ADM-MOD | Fiches, offres, avis, questions, messages signalés | valider / refuser / masquer avec motif |
| ADM-CDE | Commandes | fiche détaillée ; annulation, prolongation, remboursement, changement de statut (cycle 6.1) |
| ADM-LOG | Logistique | modes par défaut, villes, quartiers, transporteurs, points relais |
| ADM-SAV | Réclamations, tickets | médiation (messages, notes internes), décision motivée ; prise en charge, statut, priorité |
| ADM-FIN | Paiements, remboursements, reversements, commissions | saisie hors ligne (double contrôle), cycles calculer/valider/exécuter, taux et dérogations |
| ADM-FAC | Factures | registre et détail (lecture seule) |
| ADM-MKT | Promotions, codes promo | création, validation, activation |
| ADM-DEV | Devis équipe commerciale | chiffrage des lignes, conditions, envoi |
| ADM-USR | Acheteurs, entreprises, personnel, rôles, journal d'audit | désactivation, code de réinitialisation, rôles, conditions entreprise |
| ADM-RAP | Rapports | 9 rapports, période + comparaison, regroupements, graphique, tableau, Excel, impression PDF |
| ADM-PAR | Paramètres | délais/seuils/montants, motifs, référentiels fiscaux, documents légaux |

Connexion du personnel : mot de passe puis code à usage unique (double authentification, ADM-USR-05).

**Non couvert** : bannières, blocs de page d'accueil et pages de contenu (ADM-MKT) ; écran de la newsletter (les
inscriptions sont enregistrées côté backend mais pas encore consultables ici) ; rôles personnalisés ; rapprochement
bancaire automatique ; certification FEC ; envoi programmé des rapports ; fusion de comptes ; demandes RGPD
(ADM-USR-07) ; alertes de fraude.
