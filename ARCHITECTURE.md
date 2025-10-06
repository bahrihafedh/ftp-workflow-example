# Architecture de l'Application B2B Marketplace

## Vue d'Ensemble

L'application B2B Marketplace suit une architecture en couches avec séparation claire des responsabilités entre le frontend et le backend.

## Architecture Backend (.NET Core)

### Structure en Couches

```
┌─────────────────────────────────────┐
│         B2BMarketplace.API          │  ← Couche Présentation
│    (Controllers, DTOs, Services)    │
├─────────────────────────────────────┤
│         B2BMarketplace.Core         │  ← Couche Domaine
│           (Entities, Enums)         │
├─────────────────────────────────────┤
│    B2BMarketplace.Infrastructure    │  ← Couche Infrastructure
│        (DbContext, Migrations)      │
└─────────────────────────────────────┘
```

### 1. Couche API (Présentation)

**Responsabilités:**
- Exposer les endpoints RESTful
- Validation des requêtes
- Authentification et autorisation
- Transformation des données (DTOs)
- Gestion des erreurs

**Composants Principaux:**
- **Controllers**: Points d'entrée HTTP
  - `AuthController`: Authentification
  - `ProductsController`: Gestion des produits
  - `CartController`: Panier d'achat
  - `OrdersController`: Commandes
  - `CategoriesController`: Catégories

- **Services**: Logique métier
  - `AuthService`: Authentification, génération JWT
  - `ProductService`: CRUD produits, recherche
  - `CartService`: Gestion du panier
  - `OrderService`: Création et gestion des commandes

- **DTOs**: Objets de transfert de données
  - Séparation entre les modèles de domaine et l'API
  - Validation des données entrantes
  - Transformation pour les réponses

### 2. Couche Core (Domaine)

**Responsabilités:**
- Définir les entités métier
- Logique métier pure
- Règles de validation du domaine

**Entités Principales:**
- `User`: Utilisateurs (acheteurs et fournisseurs)
- `Company`: Entreprises des fournisseurs
- `Product`: Produits en vente
- `Category`: Catégories de produits
- `Order`: Commandes
- `OrderItem`: Lignes de commande
- `ShoppingCart`: Panier d'achat
- `CartItem`: Articles du panier
- `Review`: Avis sur les produits

### 3. Couche Infrastructure

**Responsabilités:**
- Accès aux données
- Configuration Entity Framework
- Migrations de base de données
- Seed data

**Composants:**
- `ApplicationDbContext`: Configuration EF Core
- Migrations: Historique des changements de schéma
- Configuration des relations entre entités

## Architecture Frontend (Angular)

### Structure Modulaire

```
client/src/app/
├── core/                    ← Services et utilitaires globaux
│   ├── guards/             # Guards de navigation
│   ├── interceptors/       # Intercepteurs HTTP
│   ├── models/             # Interfaces TypeScript
│   └── services/           # Services Angular
├── features/               ← Modules fonctionnels
│   ├── auth/              # Authentification
│   ├── home/              # Page d'accueil
│   ├── products/          # Catalogue produits
│   ├── cart/              # Panier
│   ├── orders/            # Commandes
│   └── supplier/          # Dashboard fournisseur
└── shared/                ← Composants partagés
    └── components/        # Composants réutilisables
```

### Patterns Utilisés

#### 1. Standalone Components
Tous les composants sont standalone (Angular 17+), sans NgModules.

#### 2. Signals pour l'État
Utilisation des Signals Angular pour la gestion d'état:
```typescript
currentUser = signal<User | null>(null);
cart = signal<Cart | null>(null);
```

#### 3. Services avec Injection de Dépendances
```typescript
@Injectable({ providedIn: 'root' })
export class ProductService { }
```

#### 4. Guards pour la Protection des Routes
```typescript
export const authGuard = () => {
  const authService = inject(AuthService);
  return authService.isAuthenticated();
};
```

#### 5. Intercepteurs HTTP
```typescript
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Ajout automatique du token JWT
};
```

## Flux de Données

### 1. Authentification

```
┌──────────┐      Login      ┌──────────┐
│          │ ───────────────> │          │
│  Client  │                  │   API    │
│          │ <─────────────── │          │
└──────────┘    JWT Token     └──────────┘
     │
     └─> Store in localStorage
     └─> Set in AuthService signal
     └─> Auto-attach to requests (interceptor)
```

### 2. Catalogue de Produits

```
┌──────────┐   Search Request   ┌──────────┐   Query DB   ┌──────────┐
│          │ ─────────────────> │          │ ──────────> │          │
│  Client  │                    │   API    │             │    DB    │
│          │ <───────────────── │          │ <────────── │          │
└──────────┘   Products Array   └──────────┘   Products  └──────────┘
```

### 3. Processus de Commande

```
1. Browse Products
2. Add to Cart (CartService)
3. Review Cart
4. Checkout (OrderService)
5. Clear Cart
6. View Orders
```

## Sécurité

### Backend

1. **Authentication JWT**
   - Tokens expirables (30 jours par défaut)
   - Claims: UserId, Email, Role, CompanyId

2. **Authorization**
   - Attributs `[Authorize]`
   - Rôles: Buyer, Supplier, Admin

3. **Validation**
   - Validation des DTOs
   - Règles métier dans les services

4. **Protection CORS**
   - Configuration pour autoriser uniquement le frontend

### Frontend

1. **Guards**
   - Protection des routes authentifiées
   - Redirection vers login si non authentifié

2. **Intercepteurs**
   - Ajout automatique du token JWT
   - Gestion globale des erreurs

3. **Validation**
   - Reactive Forms avec validateurs
   - Feedback utilisateur en temps réel

## Base de Données

### Schéma Relationnel

```
Users ──┬──< ShoppingCarts ──< CartItems ─> Products
        │                                        │
        └──< Orders ──< OrderItems ──────────────┘
                                                 │
Companies ──< Products                          │
            │                                    │
            └────────────────────────────────────┘
            
Categories ──< Products
          └──< SubCategories (self-reference)

Products ──< ProductImages
        └──< Reviews ──> Users
```

### Relations Principales

- **User → Company**: Many-to-One (fournisseurs)
- **Company → Products**: One-to-Many
- **Product → Category**: Many-to-One
- **Order → User**: Many-to-One (buyer)
- **Order → Company**: Many-to-One (supplier)
- **Order → OrderItems**: One-to-Many
- **ShoppingCart → User**: One-to-One
- **ShoppingCart → CartItems**: One-to-Many

## Communication API

### Format des Requêtes

**Headers:**
```
Content-Type: application/json
Authorization: Bearer {jwt_token}
```

**Exemple de Requête:**
```http
POST /api/products/search
Content-Type: application/json

{
  "searchTerm": "electronics",
  "categoryId": 1,
  "page": 1,
  "pageSize": 20
}
```

**Exemple de Réponse:**
```json
{
  "products": [...],
  "totalCount": 45,
  "page": 1,
  "pageSize": 20,
  "totalPages": 3
}
```

### Gestion des Erreurs

**Format des Erreurs:**
```json
{
  "message": "Error description"
}
```

**Codes HTTP:**
- 200: Success
- 201: Created
- 400: Bad Request
- 401: Unauthorized
- 404: Not Found
- 500: Internal Server Error

## Performance

### Backend

1. **Entity Framework**
   - Lazy loading désactivé
   - Includes explicites pour les relations
   - Requêtes optimisées avec projections

2. **Caching**
   - Possibilité d'ajouter Redis pour le cache
   - Cache des catégories (peu changeantes)

### Frontend

1. **Lazy Loading**
   - Routes chargées à la demande
   - Standalone components

2. **RxJS**
   - Observables pour la programmation réactive
   - Unsubscribe automatique avec `async` pipe

3. **Optimisations Angular**
   - OnPush change detection (quand applicable)
   - Signals pour la réactivité fine

## Scalabilité

### Améliorations Futures

1. **Backend**
   - Ajouter un cache distribué (Redis)
   - Implémenter CQRS pour séparer lectures/écritures
   - Microservices pour les fonctionnalités isolées
   - Message queues pour les tâches asynchrones

2. **Frontend**
   - Server-Side Rendering (SSR) avec Angular Universal
   - Progressive Web App (PWA)
   - State management avec NgRx pour les grandes applications

3. **Infrastructure**
   - Containerisation avec Docker
   - Orchestration avec Kubernetes
   - CI/CD avec GitHub Actions ou Azure DevOps
   - CDN pour les assets statiques

## Monitoring et Logging

### Backend

1. **Logging**
   - ILogger intégré .NET
   - Logs structurés
   - Niveaux: Debug, Info, Warning, Error

2. **Monitoring (à implémenter)**
   - Application Insights
   - Health checks
   - Metrics (requêtes/sec, temps de réponse)

### Frontend

1. **Error Tracking**
   - Console.error pour le développement
   - Possibilité d'intégrer Sentry

2. **Analytics (à implémenter)**
   - Google Analytics
   - Tracking des conversions

## Tests

### Backend

**Types de tests recommandés:**
- Unit tests: Services, business logic
- Integration tests: Controllers, database
- End-to-end tests: Flows complets

**Frameworks:**
- xUnit
- Moq pour les mocks
- Entity Framework In-Memory pour les tests

### Frontend

**Types de tests recommandés:**
- Unit tests: Services, composants
- Integration tests: Flux complets
- E2E tests: Protractor ou Cypress

**Frameworks:**
- Jasmine + Karma (par défaut Angular)
- Jest (alternative)
- Cypress pour E2E
