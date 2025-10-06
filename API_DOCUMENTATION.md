# Documentation API - B2B Marketplace

## Base URL

```
Development: http://localhost:5000/api
Production: https://your-domain.com/api
```

## Authentication

L'API utilise l'authentification JWT (JSON Web Tokens). Incluez le token dans le header de chaque requête protégée:

```
Authorization: Bearer {your_jwt_token}
```

---

## Endpoints

### Authentication

#### Register
Créer un nouveau compte utilisateur.

```http
POST /api/auth/register
```

**Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123",
  "firstName": "John",
  "lastName": "Doe",
  "phoneNumber": "+1234567890",
  "role": "Buyer",  // "Buyer" or "Supplier"
  "company": {  // Required only if role is "Supplier"
    "name": "Acme Corporation",
    "description": "Leading manufacturer of...",
    "address": "123 Business St",
    "city": "New York",
    "country": "USA",
    "phoneNumber": "+1234567890",
    "email": "contact@acme.com",
    "type": "Manufacturer"  // "Manufacturer", "Wholesaler", "Distributor", "Retailer"
  }
}
```

**Response:** `200 OK`
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "Buyer",
    "company": null
  }
}
```

#### Login
Se connecter avec un compte existant.

```http
POST /api/auth/login
```

**Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123"
}
```

**Response:** `200 OK`
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "Buyer",
    "company": null
  }
}
```

---

### Products

#### Get Product by ID
Obtenir les détails d'un produit.

```http
GET /api/products/{id}
```

**Response:** `200 OK`
```json
{
  "id": 1,
  "name": "Industrial Robot Arm",
  "description": "High-precision 6-axis robot arm...",
  "sku": "ROBOT-ARM-001",
  "price": 15000.00,
  "minimumOrderQuantity": 1,
  "stockQuantity": 50,
  "unit": "pieces",
  "imageUrl": "https://...",
  "categoryId": 3,
  "categoryName": "Machinery",
  "company": {
    "id": 1,
    "name": "Tech Manufacturing Inc.",
    "description": "...",
    "logoUrl": "https://...",
    "isVerified": true
  },
  "images": ["https://...", "https://..."],
  "averageRating": 4.5,
  "reviewCount": 23
}
```

#### Search Products
Rechercher des produits avec filtres.

```http
POST /api/products/search
```

**Body:**
```json
{
  "searchTerm": "robot",  // Optional
  "categoryId": 3,  // Optional
  "minPrice": 1000,  // Optional
  "maxPrice": 50000,  // Optional
  "page": 1,
  "pageSize": 20
}
```

**Response:** `200 OK`
```json
{
  "products": [
    {
      "id": 1,
      "name": "Industrial Robot Arm",
      // ... product details
    }
  ],
  "totalCount": 45,
  "page": 1,
  "pageSize": 20,
  "totalPages": 3
}
```

#### Create Product (Supplier Only)
Créer un nouveau produit.

```http
POST /api/products
Authorization: Bearer {token}
```

**Body:**
```json
{
  "name": "New Product",
  "description": "Product description",
  "sku": "PROD-001",
  "price": 99.99,
  "minimumOrderQuantity": 10,
  "stockQuantity": 1000,
  "unit": "pieces",
  "imageUrl": "https://...",
  "categoryId": 1
}
```

**Response:** `201 Created`
```json
{
  "id": 123,
  "name": "New Product",
  // ... full product details
}
```

#### Update Product (Supplier Only)
Modifier un produit existant.

```http
PUT /api/products/{id}
Authorization: Bearer {token}
```

**Body:** (tous les champs sont optionnels)
```json
{
  "name": "Updated Name",
  "price": 89.99,
  "stockQuantity": 1500,
  "isActive": true
}
```

**Response:** `200 OK`

#### Delete Product (Supplier Only)
Désactiver un produit.

```http
DELETE /api/products/{id}
Authorization: Bearer {token}
```

**Response:** `204 No Content`

#### Get My Products (Supplier Only)
Obtenir tous les produits du fournisseur connecté.

```http
GET /api/products/my-products
Authorization: Bearer {token}
```

**Response:** `200 OK`
```json
[
  {
    "id": 1,
    "name": "Product 1",
    // ... product details
  }
]
```

---

### Shopping Cart

#### Get Cart
Obtenir le panier de l'utilisateur connecté.

```http
GET /api/cart
Authorization: Bearer {token}
```

**Response:** `200 OK`
```json
{
  "id": 1,
  "items": [
    {
      "id": 1,
      "productId": 5,
      "productName": "Product Name",
      "productImage": "https://...",
      "price": 99.99,
      "quantity": 10,
      "minimumOrderQuantity": 5,
      "subtotal": 999.90
    }
  ],
  "totalAmount": 999.90
}
```

#### Add to Cart
Ajouter un produit au panier.

```http
POST /api/cart/items
Authorization: Bearer {token}
```

**Body:**
```json
{
  "productId": 5,
  "quantity": 10
}
```

**Response:** `200 OK` (retourne le panier complet mis à jour)

#### Update Cart Item
Modifier la quantité d'un article du panier.

```http
PUT /api/cart/items/{cartItemId}
Authorization: Bearer {token}
```

**Body:**
```json
{
  "quantity": 15
}
```

**Response:** `200 OK` (retourne le panier complet mis à jour)

#### Remove from Cart
Retirer un article du panier.

```http
DELETE /api/cart/items/{cartItemId}
Authorization: Bearer {token}
```

**Response:** `200 OK` (retourne le panier complet mis à jour)

#### Clear Cart
Vider complètement le panier.

```http
DELETE /api/cart
Authorization: Bearer {token}
```

**Response:** `204 No Content`

---

### Orders

#### Create Order
Créer une nouvelle commande.

```http
POST /api/orders
Authorization: Bearer {token}
```

**Body:**
```json
{
  "shippingAddress": "123 Main St, New York, NY 10001",
  "billingAddress": "123 Main St, New York, NY 10001",
  "notes": "Please deliver before 5pm",
  "items": [
    {
      "productId": 5,
      "quantity": 10
    },
    {
      "productId": 8,
      "quantity": 20
    }
  ]
}
```

**Response:** `201 Created`
```json
{
  "id": 1,
  "orderNumber": "ORD-20250106-A1B2C3D4",
  "orderDate": "2025-01-06T10:30:00Z",
  "status": "Pending",
  "totalAmount": 1299.90,
  "shippingCost": 0,
  "taxAmount": 0,
  "shippingAddress": "123 Main St, New York, NY 10001",
  "supplier": {
    "id": 1,
    "name": "Supplier Name",
    "description": "...",
    "logoUrl": "https://...",
    "isVerified": true
  },
  "items": [
    {
      "productId": 5,
      "productName": "Product Name",
      "productImage": "https://...",
      "quantity": 10,
      "unitPrice": 99.99,
      "totalPrice": 999.90
    }
  ]
}
```

#### Get Order by ID
Obtenir les détails d'une commande.

```http
GET /api/orders/{id}
Authorization: Bearer {token}
```

**Response:** `200 OK` (même format que Create Order)

#### Get My Orders
Obtenir toutes les commandes de l'utilisateur connecté.

```http
GET /api/orders
Authorization: Bearer {token}
```

**Response:** `200 OK`
```json
[
  {
    "id": 1,
    "orderNumber": "ORD-20250106-A1B2C3D4",
    // ... order details
  }
]
```

#### Get Supplier Orders (Supplier Only)
Obtenir toutes les commandes reçues par le fournisseur.

```http
GET /api/orders/supplier
Authorization: Bearer {token}
```

**Response:** `200 OK` (même format que Get My Orders)

---

### Categories

#### Get All Categories
Obtenir toutes les catégories principales avec sous-catégories.

```http
GET /api/categories
```

**Response:** `200 OK`
```json
[
  {
    "id": 1,
    "name": "Electronics",
    "description": "Electronic products and components",
    "iconUrl": "",
    "subCategories": [
      {
        "id": 11,
        "name": "Smartphones",
        "description": "Mobile phones and accessories",
        "iconUrl": ""
      }
    ]
  }
]
```

#### Get Category by ID
Obtenir les détails d'une catégorie spécifique.

```http
GET /api/categories/{id}
```

**Response:** `200 OK`
```json
{
  "id": 1,
  "name": "Electronics",
  "description": "Electronic products and components",
  "iconUrl": "",
  "parentCategoryId": null,
  "parentCategoryName": null,
  "subCategories": [
    {
      "id": 11,
      "name": "Smartphones",
      "description": "Mobile phones and accessories",
      "iconUrl": ""
    }
  ]
}
```

---

## Error Responses

Toutes les erreurs suivent le même format:

```json
{
  "message": "Description de l'erreur"
}
```

### Codes d'Erreur Communs

- `400 Bad Request` - Données invalides ou manquantes
- `401 Unauthorized` - Token manquant ou invalide
- `403 Forbidden` - Permissions insuffisantes
- `404 Not Found` - Ressource non trouvée
- `500 Internal Server Error` - Erreur serveur

### Exemples d'Erreurs

**Email déjà utilisé:**
```json
{
  "message": "User with this email already exists"
}
```

**Identifiants invalides:**
```json
{
  "message": "Invalid email or password"
}
```

**Produit non trouvé:**
```json
{
  "message": "Product not found"
}
```

**Non autorisé:**
```json
{
  "message": "Product not found or unauthorized"
}
```

---

## Rate Limiting

Actuellement, aucune limite de taux n'est implémentée. Pour la production, il est recommandé d'ajouter:

- Limite par IP: 100 requêtes/minute
- Limite par utilisateur: 1000 requêtes/heure

---

## Versioning

L'API est actuellement en version 1.0. Les futures versions seront accessibles via:

```
/api/v2/...
```

---

## Webhook (À venir)

Les webhooks permettront de recevoir des notifications pour:
- Nouvelles commandes (pour les fournisseurs)
- Changement de statut de commande
- Nouveau message

---

## Support

Pour toute question sur l'API:
- Documentation Swagger: `http://localhost:5000/swagger`
- Email: support@b2bmarketplace.com
- GitHub Issues: https://github.com/...
