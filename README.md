# 🤖 Projet GREG - Clone de Plateforme d'IA Générative

Bienvenue sur le dépôt du projet **GREG**, un projet scolaire réalisé en équipe. L'objectif est de développer une application web imitant une plateforme d'IA générative (type ChatGPT, Claude, Gemini).
Contrairement aux solutions classiques, nous n'hébergeons pas notre propre modèle. Notre système agit comme un agrégateur intelligent s'appuyant sur des modèles externes (LLM) via l'utilisation de 3 clés API distinctes.

## 👥 L'Équipe
- **Toi** (remplacer par ton prénom/nom)
- **Yunus**
- **Younes**
- **Sami**

## 🛠️ Stack Technique & Architecture

L'application repose sur une architecture Cloud moderne via l'écosystème Firebase :

*   **Front-End** : Application Web React stylisée avec Primer CSS. Hébergée sur **Firebase Hosting**.
*   **Back-End (IA Manager)** : API REST développée en Python avec Flask. Hébergée sur **Cloud Functions**. C'est ce service qui vient interroger les modèles d'IA.
*   **Base de données** : **Firebase Firestore** (NoSQL) pour la gestion et la sauvegarde des utilisateurs et de l'historique des conversations.
*   **Authentification** : **Firebase Authentication** pour gérer la connexion des utilisateurs (Google, Email/Mot de passe) via l'émission de tokens JWT.
*   **Fournisseurs LLM** : API génératives externes (OpenAI, Anthropic, Google, etc.).

## 🔄 Flux de Déploiement (CI/CD)

Le projet intègre une approche DevOps automatisée :
1.  Les 4 développeurs (Poste Développeur) poussent leur code source vers le **Dépôt Central "GREG"** sur GitLab.
2.  Chaque `git push` déclenche un **Pipeline GitLab CI/CD**.
3.  Le front-end React est déployé sur Firebase Hosting.
4.  Le back-end Flask est déployé simultanément sur Firebase Cloud Functions.

## ⚡ Flux d'Exécution (Utilisateur)

1.  L'utilisateur ouvre le Front-End depuis son navigateur web (`A`).
2.  Il s'authentifie via Firebase Auth et reçoit son Token JWT (`B`).
3.  Il envoie son prompt. Le Front-End envoie des requêtes API REST (Chat) au Back-End Flask (`C`).
4.  L'API Flask interroge l'IA externe avec une de ses clés API GREG (`E`) et stocke en parallèle la conversation dans Firestore (`D`).
5.  Le Front-End reçoit la réponse textuelle du LLM et l'affiche à l'écran.

---
⚠️ **Variables d'environnement :** Toutes les clés API locales de l'environnement de développement sont confinées dans le fichier `.env`. *Ce fichier ne doit sous aucun prétexte être versionné et "push" sur GitLab.*
