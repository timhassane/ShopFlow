# GUIDE D'INSTALLATION — BOUTIQUE en LIGNE

## 1. Présentation

Ce dossier contient les fichiers nécessaires à l'installation d'une boutique en ligne sur un nouveau projet Supabase.

Chaque boutique possède :

- Sa propre base de données.
- Son propre espace de stockage des images.
- Ses propres comptes administrateurs.
- Ses propres commandes et produits.

## 2. Prérequis

Avant de commencer, il faut disposer de :

- Un compte Supabase.
- Un projet Supabase créé.
- Un compte utilisateur administrateur.
- Le code source de la boutique.

## 3. Installation de la base de données

1. Ouvrir le projet Supabase.
2. Aller dans SQL Editor.
3. Créer une nouvelle requête.
4. Copier le contenu de `01-database.sql`.
5. Exécuter le script.

## 4. Configuration de la sécurité

1. Ouvrir une nouvelle requête dans SQL Editor.
2. Copier le contenu de `02-security.sql`.
3. Exécuter le script.

Cette étape active la protection RLS et configure les permissions des visiteurs et administrateurs.

## 5. Configuration du stockage des images

1. Ouvrir une nouvelle requête dans SQL Editor.
2. Copier le contenu de `03-storage.sql`.
3. Exécuter le script.

Le bucket `products-images` sera créé avec une limite de 5 Mo par image.

Formats acceptés :

- JPEG
- PNG
- WEBP

## 6. Création du compte administrateur

1. Aller dans Authentication > Users.
2. Créer le compte utilisateur de l'administrateur.
3. Récupérer son UUID.
4. Ouvrir `04-admin.sql`.
5. Remplacer `UUID_DU_ADMIN` par l'UUID du compte créé.
6. Exécuter la requête dans SQL Editor.

L'utilisateur pourra alors accéder à l'espace d'administration de la boutique.

## 7. Configuration de l'application React

Récupérer les informations du projet Supabase :

- Project URL
- Publishable key ou clé anon, selon la configuration du projet.

Configurer les variables d'environnement dans le fichier `.env` :

```env
VITE_SUPABASE_URL=URL_DU_PROJET
VITE_SUPABASE_ANON_KEY=CLE_PUBLIQUE
```

Ne jamais utiliser ou exposer la clé `service_role` dans une application React.

## 8. Vérifications après installation

Avant la mise en ligne, vérifier :

- L'affichage des produits.
- L'ajout d'un produit depuis l'administration.
- La modification d'un produit.
- La suppression d'un produit.
- L'envoi d'une commande.
- L'affichage des commandes dans l'administration.
- La modification du statut d'une commande.
- L'ajout et l'affichage des images.
- La connexion de l'administrateur.

## 9. Sécurité

Quelques règles importantes :

- Ne jamais partager les clés secrètes.
- Ne jamais exposer la clé `service_role`.
- Utiliser un mot de passe fort pour le compte administrateur.
- Activer l'authentification multifacteur lorsque cela est possible.
- Vérifier les politiques RLS avant la mise en production.

## 10. Assistance et maintenance

L'installation et la maintenance technique doivent être réalisées avec l'accès approprié au projet Supabase du propriétaire de la boutique.

Le propriétaire conserve le contrôle de son projet, de ses données et de ses comptes.
