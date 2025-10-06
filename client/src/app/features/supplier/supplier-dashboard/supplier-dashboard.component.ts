import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProductService } from '../../../core/services/product.service';
import { OrderService } from '../../../core/services/order.service';
import { CategoryService } from '../../../core/services/category.service';
import { Product } from '../../../core/models/product.model';
import { Order } from '../../../core/models/order.model';
import { Category } from '../../../core/models/category.model';

@Component({
  selector: 'app-supplier-dashboard',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="supplier-dashboard">
      <div class="container">
        <h1>Supplier Dashboard</h1>

        <!-- Tabs -->
        <div class="tabs">
          <button 
            class="tab" 
            [class.active]="activeTab === 'products'" 
            (click)="activeTab = 'products'">
            My Products
          </button>
          <button 
            class="tab" 
            [class.active]="activeTab === 'orders'" 
            (click)="activeTab = 'orders'">
            Orders
          </button>
        </div>

        <!-- Products Tab -->
        @if (activeTab === 'products') {
          <div class="tab-content">
            <div class="section-header">
              <h2>Products</h2>
              <button class="btn btn-primary" (click)="showProductForm = !showProductForm">
                {{ showProductForm ? 'Cancel' : 'Add New Product' }}
              </button>
            </div>

            @if (showProductForm) {
              <div class="card product-form">
                <h3>{{ editingProduct ? 'Edit Product' : 'Add New Product' }}</h3>
                
                @if (errorMessage) {
                  <div class="error">{{ errorMessage }}</div>
                }
                
                <form [formGroup]="productForm" (ngSubmit)="saveProduct()">
                  <div class="form-row">
                    <div class="form-group">
                      <label class="form-label">Product Name *</label>
                      <input type="text" class="form-control" formControlName="name">
                    </div>
                    
                    <div class="form-group">
                      <label class="form-label">SKU *</label>
                      <input type="text" class="form-control" formControlName="sku">
                    </div>
                  </div>

                  <div class="form-group">
                    <label class="form-label">Description *</label>
                    <textarea class="form-control" formControlName="description" rows="3"></textarea>
                  </div>

                  <div class="form-row">
                    <div class="form-group">
                      <label class="form-label">Category *</label>
                      <select class="form-control" formControlName="categoryId">
                        <option value="">Select category</option>
                        @for (category of categories; track category.id) {
                          <option [value]="category.id">{{ category.name }}</option>
                        }
                      </select>
                    </div>

                    <div class="form-group">
                      <label class="form-label">Unit *</label>
                      <input type="text" class="form-control" formControlName="unit" placeholder="e.g., pieces, kg, meters">
                    </div>
                  </div>

                  <div class="form-row">
                    <div class="form-group">
                      <label class="form-label">Price *</label>
                      <input type="number" class="form-control" formControlName="price" step="0.01">
                    </div>

                    <div class="form-group">
                      <label class="form-label">Minimum Order Quantity *</label>
                      <input type="number" class="form-control" formControlName="minimumOrderQuantity">
                    </div>

                    <div class="form-group">
                      <label class="form-label">Stock Quantity *</label>
                      <input type="number" class="form-control" formControlName="stockQuantity">
                    </div>
                  </div>

                  <div class="form-group">
                    <label class="form-label">Image URL</label>
                    <input type="text" class="form-control" formControlName="imageUrl" placeholder="https://...">
                  </div>

                  <button type="submit" class="btn btn-primary" [disabled]="!productForm.valid || savingProduct">
                    {{ savingProduct ? 'Saving...' : (editingProduct ? 'Update Product' : 'Add Product') }}
                  </button>
                </form>
              </div>
            }

            @if (products.length === 0) {
              <div class="empty-state">
                <p>No products yet. Add your first product!</p>
              </div>
            } @else {
              <div class="grid grid-3">
                @for (product of products; track product.id) {
                  <div class="product-card">
                    <img [src]="product.imageUrl || '/assets/product-placeholder.jpg'" [alt]="product.name">
                    <div class="product-info">
                      <h3>{{ product.name }}</h3>
                      <p class="sku">SKU: {{ product.sku }}</p>
                      <p class="price">\${{ product.price }} / {{ product.unit }}</p>
                      <p class="stock">Stock: {{ product.stockQuantity }}</p>
                      <p class="moq">MOQ: {{ product.minimumOrderQuantity }}</p>
                      
                      <div class="product-actions">
                        <button class="btn btn-secondary btn-sm" (click)="editProduct(product)">Edit</button>
                        <button class="btn btn-outline btn-sm" (click)="deleteProduct(product.id)">Delete</button>
                      </div>
                    </div>
                  </div>
                }
              </div>
            }
          </div>
        }

        <!-- Orders Tab -->
        @if (activeTab === 'orders') {
          <div class="tab-content">
            <h2>Incoming Orders</h2>

            @if (orders.length === 0) {
              <div class="empty-state">
                <p>No orders received yet</p>
              </div>
            } @else {
              <div class="orders-list">
                @for (order of orders; track order.id) {
                  <div class="order-card">
                    <div class="order-header">
                      <div>
                        <h3>Order #{{ order.orderNumber }}</h3>
                        <p class="order-date">{{ formatDate(order.orderDate) }}</p>
                      </div>
                      <div class="order-status" [class]="'status-' + order.status.toLowerCase()">
                        {{ order.status }}
                      </div>
                    </div>

                    <div class="order-items">
                      @for (item of order.items; track item.productId) {
                        <div class="order-item">
                          <img [src]="item.productImage || '/assets/product-placeholder.jpg'" [alt]="item.productName">
                          <div class="item-info">
                            <p class="item-name">{{ item.productName }}</p>
                            <p class="item-details">Quantity: {{ item.quantity }} × \${{ item.unitPrice }}</p>
                          </div>
                          <div class="item-total">\${{ item.totalPrice.toFixed(2) }}</div>
                        </div>
                      }
                    </div>

                    <div class="order-footer">
                      <div class="shipping-address">
                        <strong>Ship to:</strong><br>
                        {{ order.shippingAddress }}
                      </div>
                      <div class="order-total">
                        <span class="label">Total:</span>
                        <span class="amount">\${{ order.totalAmount.toFixed(2) }}</span>
                      </div>
                    </div>
                  </div>
                }
              </div>
            }
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .supplier-dashboard {
      padding: 2rem 0;
      min-height: calc(100vh - 70px);
    }
    
    h1 {
      margin-bottom: 1.5rem;
    }
    
    .tabs {
      display: flex;
      gap: 1rem;
      margin-bottom: 2rem;
      border-bottom: 2px solid #f0f0f0;
    }
    
    .tab {
      padding: 1rem 1.5rem;
      border: none;
      background: none;
      cursor: pointer;
      font-size: 1rem;
      font-weight: 500;
      color: #666;
      border-bottom: 3px solid transparent;
      transition: all 0.3s;
    }
    
    .tab.active {
      color: #ff6b35;
      border-bottom-color: #ff6b35;
    }
    
    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
    }
    
    .product-form {
      margin-bottom: 2rem;
    }
    
    .product-form h3 {
      margin-bottom: 1.5rem;
      color: #004e89;
    }
    
    .form-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
    }
    
    .product-card {
      background: white;
      border-radius: 8px;
      overflow: hidden;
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
      margin-bottom: 0.5rem;
    }
    
    .sku, .stock, .moq {
      font-size: 0.875rem;
      color: #666;
      margin-bottom: 0.25rem;
    }
    
    .price {
      color: #ff6b35;
      font-weight: 500;
      font-size: 1.125rem;
      margin: 0.5rem 0;
    }
    
    .product-actions {
      display: flex;
      gap: 0.5rem;
      margin-top: 1rem;
    }
    
    .btn-sm {
      padding: 6px 12px;
      font-size: 0.875rem;
    }
    
    .orders-list {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }
    
    .order-card {
      background: white;
      border-radius: 8px;
      padding: 1.5rem;
    }
    
    .order-header {
      display: flex;
      justify-content: space-between;
      margin-bottom: 1rem;
      padding-bottom: 1rem;
      border-bottom: 2px solid #f0f0f0;
    }
    
    .order-date {
      color: #666;
      font-size: 0.875rem;
    }
    
    .order-status {
      padding: 6px 12px;
      border-radius: 20px;
      font-size: 0.875rem;
      font-weight: 500;
    }
    
    .status-pending { background: #fff3e0; color: #e65100; }
    .status-confirmed { background: #e3f2fd; color: #0d47a1; }
    .status-processing { background: #f3e5f5; color: #4a148c; }
    .status-shipped { background: #e8f5e9; color: #1b5e20; }
    .status-delivered { background: #c8e6c9; color: #2e7d32; }
    .status-cancelled { background: #ffebee; color: #c62828; }
    
    .order-items {
      margin: 1rem 0;
    }
    
    .order-item {
      display: grid;
      grid-template-columns: 60px 1fr auto;
      gap: 1rem;
      padding: 0.75rem 0;
      border-bottom: 1px solid #f0f0f0;
    }
    
    .order-item img {
      width: 60px;
      height: 60px;
      object-fit: cover;
      border-radius: 6px;
    }
    
    .item-name {
      font-weight: 500;
      margin-bottom: 0.25rem;
    }
    
    .item-details {
      color: #666;
      font-size: 0.875rem;
    }
    
    .item-total {
      font-weight: bold;
      color: #004e89;
    }
    
    .order-footer {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      margin-top: 1rem;
      padding-top: 1rem;
      border-top: 2px solid #f0f0f0;
    }
    
    .shipping-address {
      color: #666;
      font-size: 0.875rem;
    }
    
    .order-total {
      text-align: right;
    }
    
    .order-total .label {
      display: block;
      color: #666;
      font-size: 0.875rem;
    }
    
    .order-total .amount {
      display: block;
      font-size: 1.5rem;
      font-weight: bold;
      color: #ff6b35;
    }
    
    .empty-state {
      text-align: center;
      padding: 4rem 0;
      color: #666;
    }
  `]
})
export class SupplierDashboardComponent implements OnInit {
  private fb = inject(FormBuilder);
  private productService = inject(ProductService);
  private orderService = inject(OrderService);
  private categoryService = inject(CategoryService);

  activeTab: 'products' | 'orders' = 'products';
  products: Product[] = [];
  orders: Order[] = [];
  categories: Category[] = [];
  
  showProductForm = false;
  editingProduct: Product | null = null;
  productForm: FormGroup;
  savingProduct = false;
  errorMessage = '';

  constructor() {
    this.productForm = this.fb.group({
      name: ['', Validators.required],
      description: ['', Validators.required],
      sku: ['', Validators.required],
      price: [0, [Validators.required, Validators.min(0)]],
      minimumOrderQuantity: [1, [Validators.required, Validators.min(1)]],
      stockQuantity: [0, [Validators.required, Validators.min(0)]],
      unit: ['', Validators.required],
      imageUrl: [''],
      categoryId: ['', Validators.required]
    });
  }

  ngOnInit() {
    this.loadProducts();
    this.loadOrders();
    this.loadCategories();
  }

  loadProducts() {
    this.productService.getMyProducts().subscribe({
      next: (products) => this.products = products,
      error: (error) => console.error('Error loading products', error)
    });
  }

  loadOrders() {
    this.orderService.getSupplierOrders().subscribe({
      next: (orders) => this.orders = orders,
      error: (error) => console.error('Error loading orders', error)
    });
  }

  loadCategories() {
    this.categoryService.getCategories().subscribe({
      next: (categories) => this.categories = categories,
      error: (error) => console.error('Error loading categories', error)
    });
  }

  editProduct(product: Product) {
    this.editingProduct = product;
    this.productForm.patchValue({
      name: product.name,
      description: product.description,
      sku: product.sku,
      price: product.price,
      minimumOrderQuantity: product.minimumOrderQuantity,
      stockQuantity: product.stockQuantity,
      unit: product.unit,
      imageUrl: product.imageUrl,
      categoryId: product.categoryId
    });
    this.showProductForm = true;
  }

  saveProduct() {
    if (this.productForm.valid) {
      this.savingProduct = true;
      this.errorMessage = '';

      const productData = this.productForm.value;

      const request = this.editingProduct
        ? this.productService.updateProduct(this.editingProduct.id, productData)
        : this.productService.createProduct(productData);

      request.subscribe({
        next: () => {
          this.savingProduct = false;
          this.showProductForm = false;
          this.editingProduct = null;
          this.productForm.reset();
          this.loadProducts();
        },
        error: (error) => {
          this.errorMessage = error.error.message || 'Failed to save product';
          this.savingProduct = false;
        }
      });
    }
  }

  deleteProduct(id: number) {
    if (confirm('Are you sure you want to delete this product?')) {
      this.productService.deleteProduct(id).subscribe({
        next: () => this.loadProducts(),
        error: (error) => console.error('Error deleting product', error)
      });
    }
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}
