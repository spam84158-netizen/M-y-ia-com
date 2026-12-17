# FEATURES — ALDETIC IA

> Registre lisible des fonctionnalités. La source de vérité exécutable est `packages/config/src/features.ts`.
> Dernière mise à jour : 2026-12-17 (Lot 8 — Multimédia, Knowledge, Workflow, Analytics, Admin).

## Légende

- **PLANIFIÉ** : non construit.
- **DÉVELOPPÉ** : code présent, non branché à un service externe.
- **BRANCHÉ** : service réel connecté.
- **OPÉRATIONNEL** : branché + tests d'acceptation passés.
- **BLOQUÉ** : dépendance manquante (clé, infra, autorisation) — raison indiquée.

Les quatre états de validation sont distincts et ne sont pas interchangeables : **Développée**, **Testée**, **Connectée**, **Opérationnelle en production**.

## État des modules

| Module | Groupe | Statut | Raison / note |
|---|---|---|---|
| Chat | Créer | DÉVELOPPÉ | UI + API SSE `/api/chat` réelles. BLOQUÉ sans clé fournisseur. |
| Code | Créer | DÉVELOPPÉ | Workspace IA réel + éditeur/export local. Sandbox/exécution/tests auto BLOQUÉS. |
| Builder | Créer | DÉVELOPPÉ | Génération de structure de fichiers + export local. Déploiement auto BLOQUÉ. |
| Deep Research | Créer | DÉVELOPPÉ | Sources réelles uniquement avec clé recherche ; synthèse IA BLOQUÉE sans clé IA. |
| Image | Médias | DÉVELOPPÉ | Édition locale réelle (canvas) + génération via adaptateurs OpenAI/Hugging Face. Génération BLOQUÉE sans clé serveur. |
| Vidéo | Médias | DÉVELOPPÉ | Export WebM réel via canvas/MediaRecorder. Génération par modèle BLOQUÉE sans clé. |
| Audio | Médias | DÉVELOPPÉ | Synthèse vocale et transcription navigateur réelles ; repli serveur BLOQUÉ sans `HF_API_TOKEN`. |
| Voix | Médias | DÉVELOPPÉ | Voix réellement détectées sur l’appareil via SpeechSynthesis ; clonage BLOQUÉ sans fournisseur. |
| Musique | Médias | DÉVELOPPÉ | Export WebM local réel ; génération musicale par modèle BLOQUÉE sans clé. |
| Documents | Médias | DÉVELOPPÉ | TXT/MD/JSON/HTML générés réellement dans le navigateur. PDF/DOCX/PPTX/XLSX BLOQUÉS sans bibliothèque dédiée. |
| Model Center | Intelligence | DÉVELOPPÉ | Registre + statuts réels + comparateur 2 modèles. Vote arène persisté BLOQUÉ sans base. |
| Agent Studio | Intelligence | DÉVELOPPÉ | Exécution d’agents via gateway réel. Outils externes BLOQUÉS. |
| Knowledge & Memory | Intelligence | DÉVELOPPÉ | Import réel de documents texte, segmentation et recherche lexicale sourcée. Persistance et embeddings vectoriels BLOQUÉS. |
| Data | Intelligence | PLANIFIÉ | Horizon. |
| Translate | Intelligence | PLANIFIÉ | Horizon. |
| Browser | Intelligence | PLANIFIÉ | Horizon. |
| Workflow | Automatiser | DÉVELOPPÉ | Exécution séquentielle réelle (entrée/template/IA/sortie) via SSE. Étapes IA BLOQUÉES sans fournisseur ; déclencheurs/persistance BLOQUÉS. |
| Automation | Automatiser | PLANIFIÉ | Horizon. |
| Deploy | Automatiser | PLANIFIÉ | Horizon. |
| Team | Collaborer | PLANIFIÉ | Horizon. |
| Project Manager | Collaborer | PLANIFIÉ | Horizon. |
| API Center | Plateforme | DÉVELOPPÉ | Catalogue des intégrations (présence uniquement) + endpoints réels. Jetons développeur BLOQUÉS. |
| Security | Plateforme | DÉVELOPPÉ | Session Supabase réelle. MFA/appareils/audit BLOQUÉS sans config serveur. |
| Analytics | Plateforme | DÉVELOPPÉ | Métriques réelles du processus serveur courant. Persistance, coûts et agrégation multi-instances BLOQUÉS. |
| Settings | Plateforme | DÉVELOPPÉ | Statut, compte, facturation, sécurité, API Center. |
| Account | Plateforme | DÉVELOPPÉ | Identité Supabase Auth réelle. BLOQUÉ sans projet Supabase. |
| Billing | Plateforme | DÉVELOPPÉ | Plans publics USD + état des paiements. Solde/factures BLOQUÉS sans ledger et processeur. |
| Admin | Plateforme | DÉVELOPPÉ | Accès vérifié par `public.is_admin()` côté serveur, utilisateurs réels via service role, statut des modèles. Rôles/modération/audit BLOQUÉS. |

## Blocages environnement

- **Supabase non configuré** (`NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` absentes) : auth, DB, RLS, storage et admin BLOQUÉS.
- **Service role absent** (`SUPABASE_SERVICE_ROLE_KEY`) : la liste réelle des utilisateurs de `/admin` est BLOQUÉE, même si `public.is_admin()` autorise l’accès.
- **Clés médias absentes** (`HF_API_TOKEN`, `OPENAI_API_KEY`, `REPLICATE_API_TOKEN`) : génération image/vidéo/musique/transcription serveur BLOQUÉE. Les outils locaux restent réels.
- **Redis absent** (`REDIS_URL`) : worker BullMQ inerte, jobs BLOQUÉS.
- **Clés fournisseurs IA absentes** : chat/code/builder/recherche/agents/workflow IA non CONNECTÉS.
- **Recherche web non configurée** (`TAVILY_API_KEY`, `BRAVE_SEARCH_API_KEY`, `SERPER_API_KEY`) : aucune source inventée.
- **Stripe/Mobile Money non configurés** : paiements BLOQUÉS.
- **Navigateurs Playwright absents sur Termux Android** : e2e et audit visuel BLOQUÉS localement (`docs/VISUAL_AUDIT.md`).
- **Docker absent** : sandbox BLOQUÉ.

## Matrice de vérité par fonctionnalité

| Fonctionnalité | Développée | Testée | Connectée | Opérationnelle en production |
|---|---|---|---|---|
| Chat / Code / Builder / Agents / Research | Oui | Partiellement (typecheck/lint locaux, Vitest en CI) | Non sans clés IA/recherche | Non |
| Model Center | Oui | Partiellement (typecheck/lint locaux) | Non sans clé IA | Non |
| Image (édition locale) | Oui | Partiellement (tests unitaires fournis) | Oui (API Canvas navigateur) | Non (e2e CI requise) |
| Image / Vidéo / Musique (génération modèle) | Oui (adaptateurs prêts) | Partiellement (tests unitaires des adaptateurs) | Non sans clé serveur | Non |
| Audio / Voix / Documents (navigateurs) | Oui | Partiellement (tests unitaires documents + typecheck/lint) | Oui (API navigateur réelles) | Non (e2e CI requise) |
| Knowledge & RAG | Oui | Partiellement (tests unitaires fournis, non exécutés localement) | Oui (documents fournis par l’utilisateur) | Non (persistance absente) |
| Workflow | Oui | Partiellement (tests unitaires schéma/template) | Partiellement (étapes locales ; IA sans clé BLOQUÉE) | Non |
| Analytics | Oui | Partiellement (tests unitaires du store) | Oui (événements serveur réels, volatils) | Non (persistance absente) |
| Admin | Oui | Partiellement (tests du garde + typecheck/lint) | Non sans Supabase/service role | Non |
| Compte / Sécurité / Facturation / API Center | Oui | Partiellement (typecheck/lint, tests unitaires en CI) | Non sans Supabase/paiement | Non |

`pnpm test`, `pnpm build`, Playwright et les captures `docs/screens/` n’ont pas été exécutés sur ce téléphone : leur résultat n’est pas revendiqué ici.
