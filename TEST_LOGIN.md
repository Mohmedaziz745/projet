# Guide de Test - Système de Connexion StudyMate+

## 🧪 Comment tester le système de login

### Méthode 1 : Utiliser l'utilisateur de test automatique

1. **Ouvrir la page de login**
   - Allez sur `login.html` dans votre navigateur
   - Vous verrez deux boutons en bas du formulaire : "Créer utilisateur test" et "Info débogage"

2. **Créer un utilisateur de test**
   - Cliquez sur le bouton **"Créer utilisateur test"**
   - Les champs seront automatiquement remplis avec :
     - **Email:** `test@studymate.com`
     - **Mot de passe:** `test123`

3. **Se connecter**
   - Cliquez sur **"Se connecter"**
   - Vous serez redirigé vers la page d'accueil avec un message de bienvenue

### Méthode 2 : Créer un compte manuellement

1. **S'inscrire**
   - Allez sur `register.html`
   - Remplissez le formulaire :
     - Nom complet (minimum 2 caractères)
     - Email (format valide)
     - Mot de passe (minimum 6 caractères)
     - Confirmer le mot de passe
   - Cliquez sur **"S'inscrire"**
   - Vous serez redirigé vers la page de login

2. **Se connecter**
   - Utilisez l'email et le mot de passe que vous venez de créer
   - Cliquez sur **"Se connecter"**

### Méthode 3 : Vérifier les utilisateurs existants

1. **Afficher les informations de débogage**
   - Sur la page de login, cliquez sur **"Info débogage"**
   - Une fenêtre affichera :
     - Le nombre d'utilisateurs enregistrés
     - La liste de tous les utilisateurs
     - L'utilisateur actuellement connecté (si applicable)

## ✅ Fonctionnalités testées

### Test 1 : Connexion réussie
- ✅ Remplir email et mot de passe valides
- ✅ Cliquer sur "Se connecter"
- ✅ Vérifier la redirection vers `index.html`
- ✅ Vérifier que le message de bienvenue s'affiche
- ✅ Vérifier que les liens "Tâches" et "Profil" apparaissent dans la navbar

### Test 2 : Erreur de connexion
- ✅ Essayer de se connecter avec un email inexistant
- ✅ Vérifier que le message d'erreur s'affiche
- ✅ Vérifier l'animation de shake du formulaire

### Test 3 : Validation des champs
- ✅ Essayer de soumettre le formulaire vide
- ✅ Vérifier que les champs requis sont validés par le navigateur

### Test 4 : Redirection si déjà connecté
- ✅ Se connecter
- ✅ Essayer d'accéder à `login.html` directement
- ✅ Vérifier la redirection automatique vers `index.html`

### Test 5 : Déconnexion
- ✅ Cliquer sur "Déconnexion" dans la navbar
- ✅ Vérifier la redirection vers `index.html`
- ✅ Vérifier que les liens "Inscription" et "Connexion" réapparaissent

## 🔍 Vérification du localStorage

Pour vérifier manuellement les données stockées :

1. **Ouvrir la console du navigateur** (F12)
2. **Aller dans l'onglet "Application" (Chrome) ou "Stockage" (Firefox)**
3. **Vérifier les clés :**
   - `users` : Liste de tous les utilisateurs enregistrés
   - `currentUser` : Utilisateur actuellement connecté

### Commandes console utiles :

```javascript
// Voir tous les utilisateurs
JSON.parse(localStorage.getItem('users'))

// Voir l'utilisateur connecté
JSON.parse(localStorage.getItem('currentUser'))

// Supprimer tous les utilisateurs (pour réinitialiser)
localStorage.removeItem('users')

// Se déconnecter manuellement
localStorage.removeItem('currentUser')
```

## 🐛 Dépannage

### Problème : "Email ou mot de passe incorrect"
- ✅ Vérifier que l'utilisateur existe dans localStorage
- ✅ Utiliser le bouton "Info débogage" pour voir les utilisateurs
- ✅ Créer un nouvel utilisateur de test

### Problème : Redirection ne fonctionne pas
- ✅ Vérifier que `index.html` existe dans le même dossier
- ✅ Vérifier la console du navigateur pour les erreurs JavaScript

### Problème : Les données ne persistent pas
- ✅ Vérifier que localStorage est activé dans le navigateur
- ✅ Vérifier que vous n'êtes pas en mode navigation privée

## 📝 Notes importantes

- Les mots de passe sont stockés en **clair** (non hashés) car c'est une application côté client uniquement
- En production, il faudrait utiliser un backend avec authentification sécurisée
- Les données sont stockées dans le localStorage du navigateur
- Chaque navigateur a son propre localStorage (les données ne sont pas partagées entre navigateurs)

