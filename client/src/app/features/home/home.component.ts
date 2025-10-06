import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CategoryService } from '../../core/services/category.service';
import { ProductService } from '../../core/services/product.service';
import { Category } from '../../core/models/category.model';
import { Product } from '../../core/models/product.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="home">
      <!-- Hero Section -->
      <section class="hero">
        <div class="container">
          <h1>Welcome to B2B Marketplace</h1>
          <p>Connect with trusted suppliers and manufacturers worldwide</p>
          <div class="hero-actions">
            <a routerLink="/products" class="btn btn-primary btn-lg">Browse Products</a>
            <a routerLink="/register" class="btn btn-outline btn-lg">Become a Supplier</a>
          </div>
        </div>
      </section>

      <!-- Categories -->
      <section class="section">
        <div class="container">
          <h2 class="section-title">Popular Categories</h2>
          <div class="grid grid-4">
            @for (category of categories; track category.id) {
              <a [routerLink]="['/products']" [queryParams]="{categoryId: category.id}" class="category-card">
                <div class="category-icon">📦</div>
                <h3>{{ category.name }}</h3>
                <p>{{ category.description }}</p>
              </a>
            }
          </div>
        </div>
      </section>

      <!-- Featured Products -->
      <section class="section">
        <div class="container">
          <h2 class="section-title">Featured Products</h2>
          <div class="grid grid-4">
            @for (product of featuredProducts; track product.id) {
              <a [routerLink]="['/products', product.id]" class="product-card">
                <img [src]="product.imageUrl || '/assets/product-placeholder.jpg'" [alt]="product.name">
                <div class="product-info">
                  <h3>{{ product.name }}</h3>
                  <p class="company-name">{{ product.company.name }}</p>
                  <div class="product-footer">
                    <span class="price">\${{ product.price }}</span>
                    <span class="moq">MOQ: {{ product.minimumOrderQuantity }}</span>
                  </div>
                </div>
              </a>
            }
          </div>
        </div>
      </section>

      <!-- Features -->
      <section class="section features">
        <div class="container">
          <h2 class="section-title">Why Choose Us</h2>
          <div class="grid grid-3">
            <div class="feature-card">
              <div class="feature-icon">✓</div>
              <h3>Verified Suppliers</h3>
              <p>All our suppliers are carefully verified to ensure quality and reliability</p>
            </div>
            <div class="feature-card">
              <div class="feature-icon">🚚</div>
              <h3>Global Shipping</h3>
              <p>Ship your products worldwide with our trusted logistics partners</p>
            </div>
            <div class="feature-card">
              <div class="feature-icon">💳</div>
              <h3>Secure Payments</h3>
              <p>Safe and secure payment processing for all your transactions</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .hero {
      background: linear-gradient(135deg, #004e89 0%, #ff6b35 100%);
      color: white;
      padding: 80px 0;
      text-align: center;
    }
    
    .hero h1 {
      font-size: 3rem;
      margin-bottom: 1rem;
    }
    
    .hero p {
      font-size: 1.25rem;
      margin-bottom: 2rem;
    }
    
    .hero-actions {
      display: flex;
      gap: 1rem;
      justify-content: center;
    }
    
    .btn-lg {
      padding: 15px 30px;
      font-size: 16px;
    }
    
    .section {
      padding: 60px 0;
    }
    
    .section-title {
      font-size: 2rem;
      margin-bottom: 2rem;
      text-align: center;
    }
    
    .category-card {
      background: white;
      padding: 2rem;
      border-radius: 8px;
      text-align: center;
      text-decoration: none;
      color: #333;
      transition: transform 0.3s, box-shadow 0.3s;
    }
    
    .category-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    }
    
    .category-icon {
      font-size: 3rem;
      margin-bottom: 1rem;
    }
    
    .category-card h3 {
      margin-bottom: 0.5rem;
    }
    
    .product-card {
      background: white;
      border-radius: 8px;
      overflow: hidden;
      text-decoration: none;
      color: #333;
      transition: transform 0.3s, box-shadow 0.3s;
    }
    
    .product-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    }
    
    .product-card img {
      width: 100%;
      height: 200px;
      object-fit: cover;
    }
    
    .product-info {
      padding: 1rem;
    }
    
    .product-info h3 {
      font-size: 1rem;
      margin-bottom: 0.5rem;
    }
    
    .company-name {
      color: #666;
      font-size: 0.875rem;
      margin-bottom: 0.5rem;
    }
    
    .product-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 1rem;
    }
    
    .price {
      font-size: 1.25rem;
      font-weight: bold;
      color: #ff6b35;
    }
    
    .moq {
      font-size: 0.875rem;
      color: #666;
    }
    
    .features {
      background: #f9f9f9;
    }
    
    .feature-card {
      background: white;
      padding: 2rem;
      border-radius: 8px;
      text-align: center;
    }
    
    .feature-icon {
      font-size: 3rem;
      margin-bottom: 1rem;
    }
    
    .feature-card h3 {
      margin-bottom: 1rem;
    }
  `]
})
export class HomeComponent implements OnInit {
  private categoryService = inject(CategoryService);
  private productService = inject(ProductService);

  categories: Category[] = [];
  featuredProducts: Product[] = [];

  ngOnInit() {
    this.loadCategories();
    this.loadFeaturedProducts();
  }

  loadCategories() {
    this.categoryService.getCategories().subscribe({
      next: (categories) => this.categories = categories.slice(0, 4),
      error: (error) => console.error('Error loading categories', error)
    });
  }

  loadFeaturedProducts() {
    this.productService.searchProducts({ page: 1, pageSize: 8 }).subscribe({
      next: (response) => this.featuredProducts = response.products,
      error: (error) => console.error('Error loading products', error)
    });
  }
}
