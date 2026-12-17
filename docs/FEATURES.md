# FEATURES — ALDETIC IA

> Registre lisible des fonctionnalités. La source de vérité exécutable est `packages/config/src/features.ts`.
> Dernière mise à jour : 2026-12-17 (Lots 4/5 — AI Code, Builder, Deep Research, Agent Studio, modération).

## Légende
- **PLANIFIÉ** : non construit.
- **DÉVELOPPÉ** : code présent, non branché à un service réel.
- **BRANCHÉ** : service réel connecté.
- **OPÉRATIONNEL** : branché + tests d'acceptation passés.
- **BLOQUÉ** : dépendance manquante (clé, infra, autorisation) — raison indiquée.

## État des modules

| Module | Groupe | Statut | Raison / note |
|---|---|---|---|
| Chat | Créer | DÉVELOPPÉ | UI + API SSE `/api/chat` réelles. BLOQUÉ sans clé fournisseur (OPENAI/GOOGLE/GROQ/etc.). |
| Code | Créer | DÉVELOPPÉ | Workspace IA réel (`/api/chat`, tâche `code`) + éditeur/export local. Sandbox, exécution et tests automatiques BLOQUÉS (aucun sandbox configuré). |
| Builder | Créer | DÉVELOPPÉ | Génération réelle d’une structure de fichiers via le gateway + export local. Déploiement/exécution automatiques BLOQUÉS. |
| Deep Research | Créer | DÉVELOPPÉ | API/UI recherche + synthèse IA. Sources réelles uniquement avec `TAVILY_API_KEY`, `BRAVE_SEARCH_API_KEY` ou `SERPER_API_KEY` ; sans clé IA, la synthèse est BLOQUÉE. |
| Image | Médias | PLANIFIÉ | Lot 6. Fournisseur requis. |
| Vidéo | Médias | PLANIFIÉ | Lot 6. Fournisseur requis. |
| Audio | Médias | PLANIFIÉ | Lot 6. Fournisseur requis. |
| Voix | Médias | PLANIFIÉ | Lot 6. Fournisseur requis. |
| Musique | Médias | PLANIFIÉ | Lot 6. Fournisseur requis. |
| Documents | Médias | PLANIFIÉ | Lot 6. |
| Model Center | Intelligence | DÉVELOPPÉ | Registre + statuts réels via `/api/models` et comparateur 2 modèles via `/api/compare`. Vote arène persisté BLOQUÉ sans base. |
| Agent Studio | Intelligence | DÉVELOPPÉ | Exécution d’agents via gateway réel (plan/exécution/limites). Outils externes (shell, navigateur, DB, déploiement, paiements) BLOQUÉS. |
| Knowledge & Memory | Intelligence | PLANIFIÉ | Lot 5. |
| Data | Intelligence | PLANIFIÉ | Horizon. |
| Translate | Intelligence | PLANIFIÉ | Horizon. |
| Browser | Intelligence | PLANIFIÉ | Horizon. |
| Workflow | Automatiser | PLANIFIÉ | Lot 7. |
| Automation | Automatiser | PLANIFIÉ | Lot 7. |
| Deploy | Automatiser | PLANIFIÉ | Horizon. |
| Team | Collaborer | PLANIFIÉ | Lot 1/7. |
| Project Manager | Collaborer | PLANIFIÉ | Horizon. |
| API Center | Plateforme | DÉVELOPPÉ | Statuts d’intégration serveur (présence uniquement) + endpoints réels. Jetons développeur BLOQUÉS. |
| Security | Plateforme | DÉVELOPPÉ | Session Supabase réelle + déconnexion. MFA/appareils/audit BLOQUÉS sans config serveur. |
| Analytics | Plateforme | PLANIFIÉ | Lot 7. |
| Settings | Plateforme | DÉVELOPPÉ | Navigation entre statut, compte, facturation, sécurité et API Center. |
| Account | Plateforme | DÉVELOPPÉ | Identité/e-mail/mot de passe via Supabase Auth ; réinitialisation par lien. BLOQUÉ sans projet Supabase. |
| Billing | Plateforme | DÉVELOPPÉ | Plans publics USD + état des paiements. Solde/factures BLOQUÉS sans `credit_ledger` et processeur. |
| Admin | Plateforme | PLANIFIÉ | Lot 7. |

## Blocages environnement
- **Supabase non configuré** (`NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` absentes) : auth, DB, RLS, storage BLOQUÉS — voir `docs/AUTH.md`.
- **Redis non configuré** (`REDIS_URL` absent) : worker BullMQ inerte, jobs BLOQUÉS.
- **Clés fournisseurs IA absentes** : tous les providers BLOQUÉS (aucun faux modèle). Chat/Code/Builder/Research/Agents sont DÉVELOPPÉS mais non OPÉRATIONNELS sans clé serveur.
- **Recherche web non configurée** (`TAVILY_API_KEY`, `BRAVE_SEARCH_API_KEY`, `SERPER_API_KEY` absentes) : Deep Research ne peut pas afficher de sources vérifiées ; aucun résultat n’est inventé.
- **Stripe/Mobile Money non configurés** : paiements BLOQUÉS.
- **Navigateurs Playwright non installés sur Termux Android** : exécution e2e BLOQUÉE localement; tests e2e fournis pour CI Linux.
- **Docker absent** : sandbox BLOQUÉ.

## Matrice de vérité par fonctionnalité

Les quatre états sont distincts : **Développée** (code présent), **Testée** (contrôles/tests exécutés), **Connectée** (service réel branché), **Opérationnelle en production** (acceptation validée en production).

| Fonctionnalité | Développée | Testée | Connectée | Opérationnelle en production |
|---|---|---|---|---|
| Chat | Oui | Partiellement (typecheck/lint locaux, tests Vitest en CI) | Non sans clé IA | Non |
| Code | Oui | Partiellement (typecheck/lint locaux) | Non sans clé IA | Non |
| Builder | Oui | Partiellement (typecheck/lint locaux) | Non sans clé IA | Non |
| Deep Research | Oui | Partiellement (typecheck/lint locaux) | Non sans clé recherche + IA | Non |
| Agent Studio | Oui | Partiellement (typecheck/lint locaux) | Non sans clé IA | Non |
| Model Center | Oui | Partiellement (typecheck/lint locaux) | Non sans clé IA | Non |
| Compte / Sécurité | Oui | Partiellement (typecheck/lint locaux) | Non sans Supabase | Non |
| Abonnement / crédits | Oui (plans + logique ledger pure) | Partiellement (tests unitaires fournis en CI) | Non sans paiement/ledger migré | Non |
| API Center | Oui | Partiellement (typecheck/lint locaux, test des statuts) | Non (jetons non émis) | Non |
| Paramètres / statuts | Oui | Partiellement (typecheck/lint locaux) | Oui (registre local) | Non (acceptation production requise) |

`pnpm test`, `pnpm build` et Playwright n’ont pas été exécutés sur ce téléphone : leur résultat n’est donc pas revendiqué ici.

