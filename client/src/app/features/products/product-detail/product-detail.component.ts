import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../../core/services/product.service';
import { CartService } from '../../../core/services/cart.service';
import { AuthService } from '../../../core/services/auth.service';
import { Product } from '../../../core/models/product.model';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    @if (product) {
      <div class="product-detail-page">
        <div class="container">
          <div class="product-detail">
            <div class="product-images">
              <img [src]="product.imageUrl || '/assets/product-placeholder.jpg'" [alt]="product.name">
            </div>

            <div class="product-info">
              <h1>{{ product.name }}</h1>
              
              <div class="company-info">
                <h3>{{ product.company.name }}</h3>
                @if (product.company.isVerified) {
                  <span class="verified-badge">✓ Verified</span>
                }
              </div>

              <div class="price-section">
                <div class="price">\${{ product.price }}</div>
                <div class="unit">per {{ product.unit }}</div>
              </div>

              <div class="product-meta">
                <div class="meta-item">
                  <span class="label">SKU:</span>
                  <span class="value">{{ product.sku }}</span>
                </div>
                <div class="meta-item">
                  <span class="label">Category:</span>
                  <span class="value">{{ product.categoryName }}</span>
                </div>
                <div class="meta-item">
                  <span class="label">Minimum Order:</span>
                  <span class="value">{{ product.minimumOrderQuantity }} {{ product.unit }}</span>
                </div>
                <div class="meta-item">
                  <span class="label">Stock:</span>
                  <span class="value">{{ product.stockQuantity }} {{ product.unit }}</span>
                </div>
              </div>

              @if (authService.isAuthenticated() && !authService.isSupplier()) {
                <div class="order-section">
                  <div class="quantity-input">
                    <label>Quantity (min: {{ product.minimumOrderQuantity }})</label>
                    <input 
                      type="number" 
                      class="form-control" 
                      [(ngModel)]="quantity" 
                      [min]="product.minimumOrderQuantity"
                      [max]="product.stockQuantity">
                  </div>
                  
                  <button class="btn btn-primary btn-lg" (click)="addToCart()" [disabled]="addingToCart">
                    {{ addingToCart ? 'Adding...' : 'Add to Cart' }}
                  </button>
                  
                  @if (successMessage) {
                    <div class="success">{{ successMessage }}</div>
                  }
                </div>
              } @else if (!authService.isAuthenticated()) {
                <div class="login-prompt">
                  <a routerLink="/login" class="btn btn-primary btn-lg">Login to Order</a>
                </div>
              }

              <div class="description">
                <h3>Description</h3>
                <p>{{ product.description }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    } @else {
      <div class="loading">Loading...</div>
    }
  `,
  styles: [`
    .product-detail-page {
      padding: 2rem 0;
      min-height: calc(100vh - 70px);
    }
    
    .product-detail {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 3rem;
      background: white;
      padding: 2rem;
      border-radius: 8px;
    }
    
    .product-images img {
      width: 100%;
      border-radius: 8px;
    }
    
    .product-info h1 {
      font-size: 2rem;
      margin-bottom: 1rem;
    }
    
    .company-info {
      display: flex;
      align-items: center;
      gap: 1rem;
      margin-bottom: 1.5rem;
    }
    
    .company-info h3 {
      color: #666;
      font-size: 1.125rem;
      font-weight: 500;
    }
    
    .verified-badge {
      background: #4caf50;
      color: white;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 0.875rem;
    }
    
    .price-section {
      display: flex;
      align-items: baseline;
      gap: 0.5rem;
      margin-bottom: 2rem;
    }
    
    .price {
      font-size: 2.5rem;
      font-weight: bold;
      color: #ff6b35;
    }
    
    .unit {
      color: #666;
    }
    
    .product-meta {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
      margin-bottom: 2rem;
      padding: 1.5rem;
      background: #f9f9f9;
      border-radius: 8px;
    }
    
    .meta-item {
      display: flex;
      flex-direction: column;
    }
    
    .meta-item .label {
      font-size: 0.875rem;
      color: #666;
    }
    
    .meta-item .value {
      font-weight: 500;
    }
    
    .order-section {
      margin-bottom: 2rem;
    }
    
    .quantity-input {
      margin-bottom: 1rem;
    }
    
    .quantity-input label {
      display: block;
      margin-bottom: 0.5rem;
      font-weight: 500;
    }
    
    .btn-lg {
      padding: 15px 30px;
      font-size: 16px;
      width: 100%;
    }
    
    .login-prompt {
      margin-bottom: 2rem;
    }
    
    .description {
      border-top: 2px solid #f0f0f0;
      padding-top: 2rem;
    }
    
    .description h3 {
      margin-bottom: 1rem;
    }
    
    @media (max-width: 768px) {
      .product-detail {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class ProductDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private productService = inject(ProductService);
  cartService = inject(CartService);
  authService = inject(AuthService);

  product: Product | null = null;
  quantity = 1;
  addingToCart = false;
  successMessage = '';

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadProduct(+id);
    }
  }

  loadProduct(id: number) {
    this.productService.getProduct(id).subscribe({
      next: (product) => {
        this.product = product;
        this.quantity = product.minimumOrderQuantity;
      },
      error: (error) => {
        console.error('Error loading product', error);
        this.router.navigate(['/products']);
      }
    });
  }

  addToCart() {
    if (!this.product) return;

    this.addingToCart = true;
    this.successMessage = '';

    this.cartService.addToCart({
      productId: this.product.id,
      quantity: this.quantity
    }).subscribe({
      next: () => {
        this.addingToCart = false;
        this.successMessage = 'Product added to cart!';
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: (error) => {
        console.error('Error adding to cart', error);
        this.addingToCart = false;
      }
    });
  }
}
