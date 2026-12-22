# Qadirin · قادرين

Plateforme inclusive d'insertion professionnelle pour les personnes à mobilité réduite au Maroc (**Hackathon Open Data, 3e édition, équipe 11**), construite en priorité sur **10 jeux de données officiels `data.gov.ma` (licence ODbL)**.

## Site public et espaces

- **`#/`** : Présentation du projet (`#/projet`, `#/engagements` : engagements et IA prosociale, `#/comptes`, `#/sources`, `#/a-propos`)
- **`#/sources`** : Page publique des 10 jeux `data.gov.ma` : producteur, date, usage et limites
- **`#/emploi`**, **`#/lieux`**, **`#/droits`**, **`#/amenagement`** : Offres, carte, démarches et aménagement des postes, ouverts à tous sans compte. Le menu public est dans `src/data/navigation.ts` (seulement les pages déjà prêtes).
  - `#/amenagement` : **Bureau 3D** (`src/components/Office3D.tsx`, `src/utils/officeModel.ts`). Chaque mesure cochée change la scène, le trajet de Hiba va jusqu’où les mesures le permettent, et le plan d’action s’imprime. Bureau fictif ; références du Guide MATNUHPV.
- **`#/reclamations`** : Réclamation sur un lieu (compte personnel), lue et traitée seulement par un compte ministère vérifié (`supabase/migrations/20261222111856_complaints.sql`)
- **`#/inscription`** : Choix du profil (candidat, employeur, association, administration), puis création du compte
- **`#/connexion`** : Connexion unique (e-mail et mot de passe), puis ouverture automatique du bon espace ; compte de démonstration ou profil sans compte (sur l'appareil) aussi possibles
- **`#/jeune`** : **Espace personnel** (son propre profil, ou la démo de Hiba)
  - `#/jeune` : Accueil guidé et lecture vocale
  - `#/jeune/carte` : **1 414 structures officielles** (liste rapide économe en données + carte Leaflet, pilote Drâa-Tafilalet `Midelt = 0 COAPH`, signalement en 5 questions + **pré-audit photo Claude Vision**)
  - `#/jeune/offres` : **Offres partenaires (démo)** + **archives de 20 concours réservés terminés** (`emploi-public.ma`) + **entraîneur IA concours**
  - `#/jeune/droits` : **38 démarches officielles** (`idarati.gov.ma` & `service-public.ma`)
  - `#/jeune/passeport` : **Formulaire unifié en 6 étapes** (sans diagnostic médical, enregistré sur l'appareil, bouton **Partager mon profil** : lien, code QR et WhatsApp avec accord)
  - `#/jeune/cv` : **CV** créé depuis le formulaire (AR/FR/EN, PDF via impression, aide IA à la formulation)
  - `#/jeune/assistant` : **Assistant IA RAG** ancré strictement sur `data.gov.ma` + question enregistrée à la voix (transcrite par le navigateur) et lecture vocale
- **`#/employeur`** : Profils reçus (sans diagnostic médical), réponse en direct, atelier *Adapter un poste* (`Guide MATNUHPV / Loi 10-03`), **Audit & réécriture inclusive d'offre (IA)** et **fiche d’offre unifiée** (mêmes questions et mêmes listes pour toutes les entreprises, types de besoins compris : `src/data/offerSheet.ts`)
- **`#/association`** : Validation terrain des signalements (`déclaré` → `vérifié` en direct sur la carte) et couverture Drâa-Tafilalet
- **`#/decideur`** : Décision proposée en tête, puis trois questions : où sont les manques (10 provinces sans COAPH, trouvées en croisant les fichiers COAPH et maisons de jeunes de data.gov.ma, `src/utils/coverage.ts`), combien de personnes (RGPH 2024, estimation par région = population × taux de mobilité réduite du HCP), quel premier projet Un second onglet, « Explorer les données », croise les 1 414 lieux par région, province, type et recherche, avec tableau triable et export Excel (`src/components/MinistryDashboard.tsx`).

## Accessibilité, langues & mode hors ligne

- **Trilingue** : **Français (`FR`) · العربية (`RTL`) · English (`EN`)**
- **WCAG 2.2 AA** : police `Atkinson Hyperlegible` + `IBM Plex Sans Arabic`, taille de texte (`A / A+ / A++`), mode contraste élevé (`AAA`), barre mobile basse (`52px`), `prefers-reduced-motion`
- **Hors ligne (Offline-First)** : sauvegarde automatique des données dans `localStorage` dès la première visite + `Service Worker` (`public/sw.js`), qui enregistre toutes les pages, et `manifest.webmanifest`. Les rues de la carte, les vidéos et les réponses de l’IA demandent une connexion
- **Voix naturelle** : textes fixes enregistrés avec les voix neuronales Microsoft (edge-tts, `ar-MA-MounaNeural` en arabe) par `bun scripts/make_audio.ts` ; les textes d’en-tête des pages sont dans `src/data/page_speech.json`. Les textes variables (réponses de l’assistant, profils) passent par `/api/tts` avec les mêmes voix (Azure Speech) : ajouter `AZURE_SPEECH_KEY` et `AZURE_SPEECH_REGION` dans Vercel ou `.env.local`. La voix robotique du navigateur n’est jamais utilisée

## Lancer en local

```bash
npm install
npm run dev
```

### Activer l'API Claude (optionnel, sécurisé côté serveur)

Copiez `.env.example` vers `.env.local` (jamais commité) et ajoutez votre clé :

```env
ANTHROPIC_API_KEY=sk-ant-...
CLAUDE_MODEL=claude-opus-5-5
```

Sans clé, toutes les fonctions IA basculent proprement vers le mode local hors ligne. Pour le site en ligne (Vercel) : ajouter `ANTHROPIC_API_KEY` dans les variables d’environnement ; les fonctions de `api/claude/` l’utilisent côté serveur.

### Prévenir l'entreprise de démonstration par e-mail (optionnel)

Quand Hiba postule, sa candidature apparaît dans `#/employeur`. Pour envoyer aussi un e-mail : créer un compte Resend **avec l'adresse qui doit recevoir les messages**, puis ajouter `RESEND_API_KEY` et `DEMO_COMPANY_EMAIL` dans Vercel (ou `.env.local`). Écrire à d'autres adresses demande un domaine vérifié.

### Activer les comptes réels (Supabase)

Le site en ligne lit les deux valeurs publiques `VITE_SUPABASE_URL` et `VITE_SUPABASE_PUBLISHABLE_KEY` dans `.env.production`. En local, ajoutez-les dans `.env.local`. Sans ces valeurs, l'application fonctionne sur l'appareil seulement.

- **Base** : `supabase/migrations/`. Règles d'accès testées par `supabase/tests/*.sql`.
- **Approuver une organisation** : Supabase > Table Editor > `accounts`, vérifier l'organisation (et sa région), puis mettre `approved` à `true`.
- **Banque d'offres** : une entreprise approuvée publie dans la table `offers` (fiche unifiée, réponses codées). Export : Table Editor > `offers` > Export to CSV. Une offre retirée du site reste dans la table (`withdrawn_at`).
- **Adresse du site** : Supabase > Authentication > URL Configuration, sinon les liens envoyés par e-mail n'ouvrent pas l'application.
- **E-mails** : configurer un serveur SMTP, le service par défaut n'écrit qu'aux membres de l'équipe Supabase.
- **Avant toute donnée réelle** : vérifier les obligations CNDP (loi 09-08).

## Regénérer les données `data.gov.ma`

```bash
python3 scripts/extract_opendata.py
python3 scripts/extract_qadirin_extras.py
```
