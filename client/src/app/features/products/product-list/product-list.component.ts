import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../../core/services/product.service';
import { CategoryService } from '../../../core/services/category.service';
import { Product, ProductSearchParams } from '../../../core/models/product.model';
import { Category } from '../../../core/models/category.model';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="product-list-page">
      <div class="container">
        <div class="page-header">
          <h1>Products</h1>
        </div>

        <!-- Filters -->
        <div class="filters-section">
          <div class="search-box">
            <input 
              type="text" 
              class="form-control" 
              placeholder="Search products..." 
              [(ngModel)]="searchTerm"
              (keyup.enter)="search()">
            <button class="btn btn-primary" (click)="search()">Search</button>
          </div>

          <div class="filters">
            <div class="filter-group">
              <label class="form-label">Category</label>
              <select class="form-control" [(ngModel)]="selectedCategoryId" (change)="search()">
                <option [value]="null">All Categories</option>
                @for (category of categories; track category.id) {
                  <option [value]="category.id">{{ category.name }}</option>
                }
              </select>
            </div>

            <div class="filter-group">
              <label class="form-label">Min Price</label>
              <input type="number" class="form-control" [(ngModel)]="minPrice" (change)="search()">
            </div>

            <div class="filter-group">
              <label class="form-label">Max Price</label>
              <input type="number" class="form-control" [(ngModel)]="maxPrice" (change)="search()">
            </div>
          </div>
        </div>

        @if (loading) {
          <div class="loading">Loading products...</div>
        } @else if (products.length === 0) {
          <div class="no-results">
            <p>No products found</p>
          </div>
        } @else {
          <!-- Products Grid -->
          <div class="grid grid-4">
            @for (product of products; track product.id) {
              <a [routerLink]="['/products', product.id]" class="product-card">
                <img [src]="product.imageUrl || '/assets/product-placeholder.jpg'" [alt]="product.name">
                <div class="product-info">
                  <h3>{{ product.name }}</h3>
                  <p class="company-name">{{ product.company.name }}</p>
                  <p class="category">{{ product.categoryName }}</p>
                  <div class="product-footer">
                    <span class="price">\${{ product.price }}/{{ product.unit }}</span>
                    <span class="moq">MOQ: {{ product.minimumOrderQuantity }}</span>
                  </div>
                  @if (product.averageRating > 0) {
                    <div class="rating">
                      ⭐ {{ product.averageRating.toFixed(1) }} ({{ product.reviewCount }})
                    </div>
                  }
                </div>
              </a>
            }
          </div>

          <!-- Pagination -->
          @if (totalPages > 1) {
            <div class="pagination">
              <button 
                class="btn btn-secondary" 
                [disabled]="currentPage === 1"
                (click)="changePage(currentPage - 1)">
                Previous
              </button>
              <span class="page-info">Page {{ currentPage }} of {{ totalPages }}</span>
              <button 
                class="btn btn-secondary" 
                [disabled]="currentPage === totalPages"
                (click)="changePage(currentPage + 1)">
                Next
              </button>
            </div>
          }
        }
      </div>
    </div>
  `,
  styles: [`
    .product-list-page {
      padding: 2rem 0;
      min-height: calc(100vh - 70px);
    }
    
    .page-header {
      margin-bottom: 2rem;
    }
    
    .filters-section {
      background: white;
      padding: 1.5rem;
      border-radius: 8px;
      margin-bottom: 2rem;
    }
    
    .search-box {
      display: flex;
      gap: 1rem;
      margin-bottom: 1.5rem;
    }
    
    .search-box .form-control {
      flex: 1;
    }
    
    .filters {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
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
      margin-bottom: 0.25rem;
    }
    
    .category {
      color: #ff6b35;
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
      color: #004e89;
    }
    
    .moq {
      font-size: 0.875rem;
      color: #666;
    }
    
    .rating {
      margin-top: 0.5rem;
      font-size: 0.875rem;
    }
    
    .pagination {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 1rem;
      margin-top: 2rem;
    }
    
    .page-info {
      font-weight: 500;
    }
    
    .no-results {
      text-align: center;
      padding: 4rem 0;
      color: #666;
    }
  `]
})
export class ProductListComponent implements OnInit {
  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);
  private route = inject(ActivatedRoute);

  products: Product[] = [];
  categories: Category[] = [];
  loading = false;
  
  searchTerm = '';
  selectedCategoryId: number | null = null;
  minPrice: number | null = null;
  maxPrice: number | null = null;
  
  currentPage = 1;
  pageSize = 20;
  totalPages = 1;

  ngOnInit() {
    this.loadCategories();
    
    this.route.queryParams.subscribe(params => {
      if (params['categoryId']) {
        this.selectedCategoryId = +params['categoryId'];
      }
      this.search();
    });
  }

  loadCategories() {
    this.categoryService.getCategories().subscribe({
      next: (categories) => this.categories = categories,
      error: (error) => console.error('Error loading categories', error)
    });
  }

  search() {
    this.loading = true;
    const params: ProductSearchParams = {
      page: this.currentPage,
      pageSize: this.pageSize,
      searchTerm: this.searchTerm || undefined,
      categoryId: this.selectedCategoryId || undefined,
      minPrice: this.minPrice || undefined,
      maxPrice: this.maxPrice || undefined
    };

    this.productService.searchProducts(params).subscribe({
      next: (response) => {
        this.products = response.products;
        this.totalPages = response.totalPages;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading products', error);
        this.loading = false;
      }
    });
  }

  changePage(page: number) {
    this.currentPage = page;
    this.search();
    window.scrollTo(0, 0);
  }
}
