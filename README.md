# B2B Marketplace - Plateforme E-commerce B2B

Une application web B2B complète similaire à Alibaba, construite avec .NET Core et Angular.

## 🚀 Fonctionnalités

### Pour les Acheteurs
- **Catalogue de produits** - Parcourir et rechercher des produits par catégorie, prix, etc.
- **Gestion du panier** - Ajouter des produits au panier avec quantités minimales de commande
- **Passation de commandes** - Passer des commandes avec adresses de livraison et facturation
- **Historique des commandes** - Consulter toutes les commandes passées et leur statut
- **Fournisseurs vérifiés** - Identifier les fournisseurs vérifiés

### Pour les Fournisseurs
- **Tableau de bord fournisseur** - Gérer les produits et les commandes
- **Gestion des produits** - Créer, modifier et supprimer des produits
- **Gestion des commandes** - Voir toutes les commandes entrantes
- **Profil entreprise** - Informations sur l'entreprise avec statut de vérification

### Fonctionnalités Générales
- **Authentification JWT** - Connexion et inscription sécurisées
- **Rôles utilisateurs** - Acheteur, Fournisseur, Administrateur
- **Recherche avancée** - Filtrer par catégorie, prix, mots-clés
- **Interface moderne** - UI/UX moderne et responsive
- **API RESTful** - Architecture backend propre et bien structurée

## 🛠️ Technologies Utilisées

### Backend (.NET Core)
- **ASP.NET Core 8.0** - Framework web
- **Entity Framework Core** - ORM
- **SQL Server** - Base de données
- **JWT Authentication** - Sécurité
- **BCrypt.Net** - Hachage des mots de passe
- **Swagger** - Documentation API

### Frontend (Angular)
- **Angular 17** - Framework frontend
- **TypeScript** - Langage de programmation
- **RxJS** - Programmation réactive
- **Standalone Components** - Architecture moderne
- **Signals** - Gestion d'état

## 📋 Prérequis

- **.NET 8.0 SDK** - [Télécharger](https://dotnet.microsoft.com/download)
- **Node.js 18+** - [Télécharger](https://nodejs.org/)
- **SQL Server** ou **SQL Server LocalDB**
- **Angular CLI** - `npm install -g @angular/cli`

## 🚦 Installation et Démarrage

### 1. Backend (.NET Core)

```bash
# Naviguer vers le dossier backend
cd src/B2BMarketplace.API

# Restaurer les packages
dotnet restore

# Mettre à jour la chaîne de connexion dans appsettings.json si nécessaire
# "DefaultConnection": "Server=(localdb)\\mssqllocaldb;Database=B2BMarketplaceDb;..."

# Créer et initialiser la base de données
dotnet ef database update --project ../B2BMarketplace.Infrastructure

# Lancer l'API
dotnet run
```

L'API sera disponible sur `http://localhost:5000` et Swagger sur `http://localhost:5000/swagger`

### 2. Frontend (Angular)

```bash
# Naviguer vers le dossier client
cd client

# Installer les dépendances
npm install

# Lancer l'application Angular
ng serve
```

L'application sera disponible sur `http://localhost:4200`

## 🗄️ Migrations de Base de Données

Pour créer une nouvelle migration après modification des entités :

```bash
cd src/B2BMarketplace.Infrastructure

# Créer une migration
dotnet ef migrations add NomDeLaMigration --startup-project ../B2BMarketplace.API

# Appliquer la migration
dotnet ef database update --startup-project ../B2BMarketplace.API
```

## 📁 Structure du Projet

```
B2BMarketplace/
├── src/
│   ├── B2BMarketplace.API/          # API Web
│   │   ├── Controllers/             # Contrôleurs API
│   │   ├── DTOs/                    # Data Transfer Objects
│   │   └── Services/                # Services métier
│   ├── B2BMarketplace.Core/         # Domaine
│   │   └── Entities/                # Entités du domaine
│   └── B2BMarketplace.Infrastructure/  # Infrastructure
│       └── Data/                    # DbContext et migrations
├── client/                          # Application Angular
│   └── src/
│       └── app/
│           ├── core/                # Services et modèles
│           ├── features/            # Composants fonctionnels
│           └── shared/              # Composants partagés
└── README.md
```

## 🔐 Comptes de Test

Après l'installation, vous pouvez créer des comptes via l'interface d'inscription :

### Acheteur
- Rôle : Buyer
- Peut parcourir les produits et passer des commandes

### Fournisseur
- Rôle : Supplier
- Peut gérer les produits et voir les commandes

## 📚 API Endpoints

### Authentication
- `POST /api/auth/login` - Connexion
- `POST /api/auth/register` - Inscription

### Products
- `GET /api/products/{id}` - Obtenir un produit
- `POST /api/products/search` - Rechercher des produits
- `POST /api/products` - Créer un produit (Fournisseur)
- `PUT /api/products/{id}` - Modifier un produit (Fournisseur)
- `DELETE /api/products/{id}` - Supprimer un produit (Fournisseur)
- `GET /api/products/my-products` - Mes produits (Fournisseur)

### Cart
- `GET /api/cart` - Obtenir le panier
- `POST /api/cart/items` - Ajouter au panier
- `PUT /api/cart/items/{id}` - Modifier quantité
- `DELETE /api/cart/items/{id}` - Retirer du panier
- `DELETE /api/cart` - Vider le panier

### Orders
- `GET /api/orders` - Mes commandes
- `GET /api/orders/{id}` - Détails d'une commande
- `POST /api/orders` - Créer une commande
- `GET /api/orders/supplier` - Commandes fournisseur

### Categories
- `GET /api/categories` - Liste des catégories
- `GET /api/categories/{id}` - Détails d'une catégorie

## 🎨 Fonctionnalités à Venir

- [ ] Système de messagerie entre acheteurs et fournisseurs
- [ ] Avis et notations détaillés
- [ ] Suivi des commandes en temps réel
- [ ] Tableau de bord analytique pour fournisseurs
- [ ] Upload d'images pour les produits
- [ ] Système de paiement intégré
- [ ] Gestion des devis
- [ ] Système de favoris
- [ ] Notifications par email
- [ ] Support multi-devises

## 🤝 Contribution

Les contributions sont les bienvenues ! N'hésitez pas à ouvrir une issue ou soumettre une pull request.

## 📝 Licence

Ce projet est sous licence MIT.

## 👥 Auteur

Créé pour démontrer une application B2B complète avec .NET Core et Angular.

## 📞 Support

Pour toute question ou problème, veuillez ouvrir une issue sur le dépôt GitHub.
