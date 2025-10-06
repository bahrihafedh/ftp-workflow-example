# Guide de Configuration - B2B Marketplace

Ce guide vous accompagnera dans la configuration complète de l'application B2B Marketplace.

## Table des Matières

1. [Installation des Prérequis](#installation-des-prérequis)
2. [Configuration de la Base de Données](#configuration-de-la-base-de-données)
3. [Configuration du Backend](#configuration-du-backend)
4. [Configuration du Frontend](#configuration-du-frontend)
5. [Premiers Pas](#premiers-pas)
6. [Résolution des Problèmes](#résolution-des-problèmes)

## Installation des Prérequis

### 1. .NET 8.0 SDK

**Windows:**
```bash
# Télécharger depuis https://dotnet.microsoft.com/download
# Vérifier l'installation
dotnet --version
```

**Linux/macOS:**
```bash
# Suivre les instructions sur https://dotnet.microsoft.com/download
dotnet --version
```

### 2. Node.js et npm

**Windows:**
```bash
# Télécharger depuis https://nodejs.org/
# Vérifier l'installation
node --version
npm --version
```

**Linux:**
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

**macOS:**
```bash
brew install node
```

### 3. Angular CLI

```bash
npm install -g @angular/cli
ng version
```

### 4. SQL Server

**Windows:**
- Télécharger SQL Server Express depuis [Microsoft](https://www.microsoft.com/sql-server/sql-server-downloads)
- Ou utiliser SQL Server LocalDB (inclus avec Visual Studio)

**Linux/macOS:**
- Utiliser Docker:
```bash
docker run -e "ACCEPT_EULA=Y" -e "SA_PASSWORD=YourStrong@Passw0rd" \
   -p 1433:1433 --name sqlserver \
   -d mcr.microsoft.com/mssql/server:2022-latest
```

## Configuration de la Base de Données

### Option 1: SQL Server LocalDB (Windows)

La configuration par défaut utilise LocalDB. Aucune modification nécessaire.

### Option 2: SQL Server Standard

Modifier `src/B2BMarketplace.API/appsettings.json`:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=B2BMarketplaceDb;User Id=sa;Password=YourPassword;TrustServerCertificate=true"
  }
}
```

### Créer la Base de Données

```bash
# Installer l'outil EF Core
dotnet tool install --global dotnet-ef

# Naviguer vers le projet Infrastructure
cd src/B2BMarketplace.Infrastructure

# Créer la migration initiale
dotnet ef migrations add InitialCreate --startup-project ../B2BMarketplace.API

# Créer la base de données
dotnet ef database update --startup-project ../B2BMarketplace.API
```

## Configuration du Backend

### 1. Restaurer les Packages

```bash
cd src/B2BMarketplace.API
dotnet restore
```

### 2. Configuration JWT (Optionnel)

Modifier `appsettings.json` pour personnaliser la clé JWT:

```json
{
  "Jwt": {
    "Key": "VotreCleSuperSecreteQuiFaitAuMoins32Caracteres!",
    "Issuer": "B2BMarketplace",
    "ExpiryInDays": 30
  }
}
```

### 3. Lancer le Backend

```bash
dotnet run
```

Le backend sera accessible sur:
- API: http://localhost:5000
- Swagger UI: http://localhost:5000/swagger

### 4. Tester l'API

Ouvrir http://localhost:5000/swagger dans votre navigateur pour tester les endpoints.

## Configuration du Frontend

### 1. Installer les Dépendances

```bash
cd client
npm install
```

### 2. Configuration de l'URL de l'API

Si votre API tourne sur un port différent, modifier `client/src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:VOTRE_PORT/api'
};
```

### 3. Lancer le Frontend

```bash
ng serve
```

L'application sera accessible sur http://localhost:4200

## Premiers Pas

### 1. Créer un Compte Fournisseur

1. Aller sur http://localhost:4200/register
2. Remplir le formulaire
3. Sélectionner le rôle "Supplier"
4. Remplir les informations de l'entreprise
5. Cliquer sur "Register"

### 2. Ajouter des Produits

1. Se connecter avec le compte fournisseur
2. Aller sur "My Products" dans le menu
3. Cliquer sur "Add New Product"
4. Remplir les informations du produit
5. Cliquer sur "Add Product"

### 3. Créer un Compte Acheteur

1. Se déconnecter
2. Créer un nouveau compte avec le rôle "Buyer"
3. Se connecter

### 4. Passer une Commande

1. Parcourir les produits
2. Cliquer sur un produit pour voir les détails
3. Ajouter au panier
4. Aller au panier
5. Cliquer sur "Proceed to Checkout"
6. Remplir les adresses de livraison et facturation
7. Cliquer sur "Place Order"

## Résolution des Problèmes

### Erreur: "Cannot connect to database"

**Solution:**
```bash
# Vérifier que SQL Server est en cours d'exécution
# Windows: Services → SQL Server
# Linux/Mac: docker ps (si utilisation de Docker)

# Vérifier la chaîne de connexion dans appsettings.json
# Tester la connexion avec SQL Server Management Studio
```

### Erreur: "Port already in use"

**Backend:**
```bash
# Modifier le port dans launchSettings.json
# src/B2BMarketplace.API/Properties/launchSettings.json
```

**Frontend:**
```bash
# Utiliser un port différent
ng serve --port 4300
```

### Erreur: "CORS policy"

**Solution:**
Vérifier que l'URL du frontend est dans la politique CORS du backend (`Program.cs`):

```csharp
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngular",
        builder => builder
            .WithOrigins("http://localhost:4200") // Modifier si nécessaire
            .AllowAnyMethod()
            .AllowAnyHeader()
            .AllowCredentials());
});
```

### Erreur de Migration

```bash
# Supprimer la base de données
dotnet ef database drop --startup-project ../B2BMarketplace.API

# Supprimer les migrations
rm -rf Migrations/

# Recréer les migrations
dotnet ef migrations add InitialCreate --startup-project ../B2BMarketplace.API
dotnet ef database update --startup-project ../B2BMarketplace.API
```

### Problèmes npm

```bash
# Nettoyer le cache npm
npm cache clean --force

# Supprimer node_modules et réinstaller
rm -rf node_modules package-lock.json
npm install
```

## Production

### Backend

```bash
# Publier l'application
dotnet publish -c Release -o ./publish

# Modifier appsettings.Production.json avec les vraies valeurs
```

### Frontend

```bash
# Build de production
ng build --configuration production

# Les fichiers seront dans client/dist/
```

## Support

Pour toute question ou problème:
1. Vérifier ce guide de configuration
2. Consulter les logs du backend et du frontend
3. Vérifier la documentation Swagger de l'API
4. Ouvrir une issue sur GitHub

## Sécurité

⚠️ **Important pour la production:**

1. Changer la clé JWT dans `appsettings.json`
2. Utiliser des certificats SSL (HTTPS)
3. Sécuriser la base de données
4. Ne jamais exposer les clés secrètes dans le code source
5. Utiliser des variables d'environnement pour les secrets
6. Activer l'authentification à deux facteurs
7. Implémenter une limite de taux (rate limiting)

## Ressources Utiles

- [Documentation .NET](https://docs.microsoft.com/dotnet/)
- [Documentation Angular](https://angular.io/docs)
- [Documentation EF Core](https://docs.microsoft.com/ef/core/)
- [Documentation SQL Server](https://docs.microsoft.com/sql/)
