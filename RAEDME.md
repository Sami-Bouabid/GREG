# Cahier des charges

# Projet GREG — Cahier des Charges

> **Version 2.0 — Révision suite aux retours de correction**  
> Les modifications par rapport à la v1 sont signalées par  *(Corrigé)* .

---

## 1. Contexte et Objectifs

L'Intelligence Artificielle est devenue indispensable, mais les utilisateurs font face à l'éparpillement des outils, à des limites d'API contraignantes sur les versions gratuites, et à une perte d'historique. GREG est une interface web unifiée s'inspirant de solutions comme LM Studio. Le projet a pour but de centraliser l'accès à 3 modèles LLM (Deepseek, Gemini, Groq), de gérer intelligemment les quotas par modèle, et d'offrir une interface utilisateur ergonomique prototypée en amont.

---

## 2. Spécifications Fonctionnelles

### A. Interface et Expérience Utilisateur (UI/UX)

- Prototypage préalable des interfaces (Wireframes/Mockups) privilégiant l'UX avant le développement.
- Interface supportant le mode sombre et le mode clair.
- Application multi-langue.

### B. Gestion des Utilisateurs et Quotas  *(Corrigé)*

- Inscription et connexion via Firebase Auth.
- **Suivi granulaire des quotas par modèle et par dimension** : chaque fournisseur d'API expose des limites distinctes (RPM — requêtes par minute, RPD — requêtes par jour, TPM — tokens par minute). Le système doit tracker ces métriques indépendamment pour chaque modèle via l'entité `ModelQuota` (voir section 5.3).
- Le moteur de routage de fallback consulte ces quotas granulaires pour décider vers quel modèle de secours basculer.

### C. Chat Multi-Modèles et Multimodalité

- Possibilité de basculer dynamiquement entre Deepseek, Gemini et Groq.
- Saisie de prompts textuels avec formatage de la réponse (Markdown, blocs de code).
- Multimodalité : support de l'upload de fichiers (PDF, TXT, images) pour l'analyse.
- Intégration de fonctionnalités Speech-to-Text (STT) et Text-to-Speech (TTS).
- Chaque modèle est associé à des flags de capacités multimodales (`supports_vision`​, `supports_documents`​, `supports_audio`​). Le routage de fallback vérifie la compatibilité avant de rediriger une requête contenant un fichier  *(Corrigé — voir section 2.D)* .

### D. Gestion du Fallback Multimodal  *(Corrigé — section ajoutée)*

En cas d'erreur HTTP 429 sur un modèle, le système de fallback applique les règles suivantes :

1. **Requête texte seul** : routage automatique vers n'importe quel modèle de secours disponible avec quota suffisant.
2. **Requête avec fichier joint (image, PDF)**  :

   - Le backend vérifie si le modèle de secours est capable de traiter le type de fichier concerné.
   - Si incompatible : fallback **annulé**, message d'erreur explicite retourné à l'utilisateur.
   - Si compatible : routage normal vers le modèle de secours.
3. **Requête audio (STT)**  : même logique de vérification de compatibilité avant routage.

### E. Historique des Conversations

- Sauvegarde persistante des échanges en base de données.
- Historique listé dans une barre latérale et consultable à tout moment.

---

## 3. Spécifications Non-Fonctionnelles et Contraintes

|Critère|Détail|
| ---------------------| -------------------------------------------------------------------------------------------|
|Gratuité|Utilisation stricte de solutions cloud et API 100% gratuites|
|Gestion Rate Limits|Routage automatique vers modèle de secours compatible en cas de HTTP 429|
|Performance|Timeout > 60 secondes pour l'attente d'une réponse IA|
|Sécurité|Clés d'API uniquement en variables d'environnement backend, validation JWT systématique|

---

## 4. Architecture et Stack Technique  *(Corrigé)*

|Composant|Technologie|Rôle|
| -----------------------| -----------------------| -----------------------------------------------------------------|
|Frontend|React.js + Primer CSS|Interface client, gestion de l'état, design system|
|Backend|Flask (Python)|API REST, gestion quotas granulaires, routage des requêtes|
|Base de données|Firebase Firestore|Profils, quotas par modèle, sessions, messages|
|Authentification|Firebase Auth|Identités sécurisées, tokens JWT|
|Modèles IA|API REST Tierces|Deepseek, Gemini, Groq|
|CI/CD|GitLab CI|Pipeline automatisé (build, test, deploy)|
|Hébergement Backend|**Render**  *(Corrigé)*|PaaS gratuit sans restriction réseau sortante vers API tierces|
|Hébergement Frontend|Firebase Hosting|Hébergement statique du build React|

> **Pourquoi Render et non Firebase Functions ?**  Le plan Spark (gratuit) de Firebase Cloud Functions bloque les requêtes réseau sortantes vers des services non-Google. Cela rendrait impossible les appels vers Groq et Deepseek. Render (plan gratuit) n'impose pas cette restriction.

---

## 5. Modélisation UML et Base de Données

### 5.1. Diagramme de Cas d'Utilisation

```mermaid
flowchart TD
    U(["👤 Utilisateur"])

    subgraph GREG ["Système GREG"]
        UC1["Choisir un modèle IA\n(Gemini · Groq · Deepseek)"]
        UC2["Envoyer un prompt\n(texte · fichier · audio)"]
        UC3["Consulter l'historique"]
        UC4["Gérer les quotas par modèle\n(RPM · RPD · TPM)"]
    end

    U --> UC1
    U --> UC2
    U --> UC3
    UC2 -.->|«include»| UC4
```

### 5.2. Diagramme de Séquence  *(Corrigé)*

```mermaid
sequenceDiagram
    participant F as Frontend
    participant B as Backend Flask
    participant DB as Firestore
    participant G as API Gemini
    participant GR as API Groq

    F->>B: POST /api/message (JWT)
    B->>DB: Vérifie quota modèle Gemini

    alt Quota KO
        B-->>F: Erreur "quota atteint"
    else Quota OK
        B->>G: Requête LLM

        alt Succès 200
            G-->>B: Réponse générée
            B->>DB: Sauvegarde + décrémente quota Gemini
            B-->>F: Réponse formatée

        else Erreur 429
            G-->>B: HTTP 429

            alt Requête texte seul
                B->>GR: Requête LLM fallback
                GR-->>B: Réponse générée
                B->>DB: Sauvegarde + décrémente quota Groq
                B-->>F: Réponse formatée

            else Fichier joint + Groq incompatible
                Note over B: Vérifie supports_vision / supports_documents
                B-->>F: Erreur "modèle de secours incompatible"
            end
        end
    end
```

### 5.3. Diagramme de Classes  *(Corrigé)*

```mermaid
classDiagram
    class User {
        +String id
        +String nom
        +String email
    }

    class ModelQuota {
        +String id
        +String user_id
        +String model_id
        +Int rpm_remaining
        +Int rpd_remaining
        +Int tpm_remaining
        +Date reset_at
    }

    class Conversation {
        +String id
        +String user_id
        +Date date
    }

    class Message {
        +String id
        +String conversation_id
        +String contenu
        +String role
        +String model_id
        +String file_ref
        +String file_type
        +Date date
    }

    class Model {
        +String id
        +String nom
        +String type
        +Boolean supports_vision
        +Boolean supports_documents
        +Boolean supports_audio
    }

    User "1" --> "0..*" ModelQuota : possède
    User "1" --> "0..*" Conversation : possède
    Conversation "1" --> "1..*" Message : contient
    Message "0..*" --> "1" Model : utilise
    ModelQuota "0..*" --> "1" Model : référence
```

**Corrections apportées au modèle de données :**

- ​**​`ModelQuota`​**​  **(nouvelle entité)**  : remplace le champ `Int quota`​ unique dans `User`. Chaque utilisateur possède une entrée par modèle avec compteurs indépendants RPM, RPD, TPM et date de réinitialisation. C'est cette table que consulte le moteur de routage pour décider d'un fallback.
- ​**​`Model.supports_vision / supports_documents / supports_audio`​** : flags booléens indiquant les capacités multimodales. Le backend les consulte avant tout routage de fallback pour éviter d'envoyer un payload incompatible.
- ​**​`Message.file_ref`​**​ **et** **​`Message.file_type`​** : stockent la référence Firebase Storage et le type MIME du fichier joint. Sans ces champs, il est impossible de reconstituer le contexte d'une conversation multimodale depuis l'historique.

---

## 6. Organisation, Équipe et Méthodologie

- **Méthodologie** : Agile avec tableau Kanban (À faire / En cours / Terminé) pour le suivi en temps réel et l'assignation des tickets.

|Membre|Rôle|
| --------| ----------------------------------------------------------------------|
|Adam|Lead Frontend — React, Primer CSS, UI/UX|
|Sami|Lead Backend — Flask, intégration multi-modèles, logique fallback|
|Younes|Lead Data & Auth — Firestore, quotas granulaires par modèle|
|Yunus|DevOps & Architecture — GitLab CI/CD, Render, Kanban, UML|

- **Planning** : sprints itératifs calés sur les séances de TP du calendrier.
