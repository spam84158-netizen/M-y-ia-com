# FEATURES — ALDETIC IA

> Registre lisible des fonctionnalités. La source de vérité exécutable est `packages/config/src/features.ts`.
> Dernière mise à jour : 2026-12-17 (Lot 0).

## Légende
- **PLANIFIÉ** : non construit.
- **DÉVELOPPÉ** : code présent, non branché à un service réel.
- **BRANCHÉ** : service réel connecté.
- **OPÉRATIONNEL** : branché + tests d'acceptation passés.
- **BLOQUÉ** : dépendance manquante (clé, infra, autorisation) — raison indiquée.

## État Lot 0

| Module | Groupe | Statut | Raison / note |
|---|---|---|---|
| Chat | Créer | DÉVELOPPÉ | UI + API SSE `/api/chat` réelles. BLOQUÉ sans clé fournisseur (OPENAI/GOOGLE/GROQ/etc.). |
| Code | Créer | PLANIFIÉ | Lot 4. |
| Builder | Créer | PLANIFIÉ | Lot 4. |
| Deep Research | Créer | PLANIFIÉ | Lot 5. |
| Image | Médias | PLANIFIÉ | Lot 6. Fournisseur requis. |
| Vidéo | Médias | PLANIFIÉ | Lot 6. Fournisseur requis. |
| Audio | Médias | PLANIFIÉ | Lot 6. Fournisseur requis. |
| Voix | Médias | PLANIFIÉ | Lot 6. Fournisseur requis. |
| Musique | Médias | PLANIFIÉ | Lot 6. Fournisseur requis. |
| Documents | Médias | PLANIFIÉ | Lot 6. |
| Model Center | Intelligence | DÉVELOPPÉ | Registre + statuts réels via `/api/models`. Comparateur/arena à faire. |
| Agent Studio | Intelligence | PLANIFIÉ | Lot 5. |
| Knowledge & Memory | Intelligence | PLANIFIÉ | Lot 5. |
| Data | Intelligence | PLANIFIÉ | Horizon. |
| Translate | Intelligence | PLANIFIÉ | Horizon. |
| Browser | Intelligence | PLANIFIÉ | Horizon. |
| Workflow | Automatiser | PLANIFIÉ | Lot 7. |
| Automation | Automatiser | PLANIFIÉ | Lot 7. |
| Deploy | Automatiser | PLANIFIÉ | Horizon. |
| Team | Collaborer | PLANIFIÉ | Lot 1/7. |
| Project Manager | Collaborer | PLANIFIÉ | Horizon. |
| API Center | Plateforme | PLANIFIÉ | Lot 7. |
| Security | Plateforme | PLANIFIÉ | Lot 1. |
| Analytics | Plateforme | PLANIFIÉ | Lot 7. |
| Settings | Plateforme | DÉVELOPPÉ | Shell de réglages + page statut réels. Auth/facturation non branchées. |
| Admin | Plateforme | PLANIFIÉ | Lot 7. |

## Blocages environnement (Lot 0)
- **Supabase non configuré** (`NEXT_PUBLIC_SUPABASE_URL` / clés absentes) : auth, DB, RLS, storage BLOQUÉS.
- **Redis non configuré** (`REDIS_URL` absent) : worker BullMQ inerte, jobs BLOQUÉS.
- **Clés fournisseurs IA absentes** : tous les providers BLOQUÉS (aucun faux modèle).
- **Stripe/Mobile Money non configurés** : paiements BLOQUÉS.
- **Navigateurs Playwright non installés sur Termux Android** : exécution e2e BLOQUÉE localement; tests e2e fournis pour CI Linux.
- **Docker absent** : sandbox BLOQUÉ.
