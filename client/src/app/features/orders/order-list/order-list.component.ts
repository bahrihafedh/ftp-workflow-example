import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { OrderService } from '../../../core/services/order.service';
import { Order } from '../../../core/models/order.model';

@Component({
  selector: 'app-order-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="orders-page">
      <div class="container">
        <h1>My Orders</h1>

        @if (loading) {
          <div class="loading">Loading orders...</div>
        } @else if (orders.length === 0) {
          <div class="empty-state">
            <p>You haven't placed any orders yet</p>
            <a routerLink="/products" class="btn btn-primary">Start Shopping</a>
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

                <div class="supplier-info">
                  <strong>Supplier:</strong> {{ order.supplier.name }}
                  @if (order.supplier.isVerified) {
                    <span class="verified-badge">✓ Verified</span>
                  }
                </div>

                <div class="order-items">
                  @for (item of order.items; track item.productId) {
                    <div class="order-item">
                      <img [src]="item.productImage || '/assets/product-placeholder.jpg'" [alt]="item.productName">
                      <div class="item-info">
                        <p class="item-name">{{ item.productName }}</p>
                        <p class="item-details">Quantity: {{ item.quantity }} × \${{ item.unitPrice }}</p>
                      </div>
                      <div class="item-total">
                        \${{ item.totalPrice.toFixed(2) }}
                      </div>
                    </div>
                  }
                </div>

                <div class="order-footer">
                  <div class="shipping-address">
                    <strong>Shipping to:</strong><br>
                    {{ order.shippingAddress }}
                  </div>
                  <div class="order-total">
                    <span class="label">Total Amount:</span>
                    <span class="amount">\${{ order.totalAmount.toFixed(2) }}</span>
                  </div>
                </div>
              </div>
            }
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .orders-page {
      padding: 2rem 0;
      min-height: calc(100vh - 70px);
    }
    
    h1 {
      margin-bottom: 2rem;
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
      align-items: flex-start;
      margin-bottom: 1rem;
      padding-bottom: 1rem;
      border-bottom: 2px solid #f0f0f0;
    }
    
    .order-header h3 {
      margin-bottom: 0.25rem;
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
    
    .status-pending {
      background: #fff3e0;
      color: #e65100;
    }
    
    .status-confirmed {
      background: #e3f2fd;
      color: #0d47a1;
    }
    
    .status-processing {
      background: #f3e5f5;
      color: #4a148c;
    }
    
    .status-shipped {
      background: #e8f5e9;
      color: #1b5e20;
    }
    
    .status-delivered {
      background: #c8e6c9;
      color: #2e7d32;
    }
    
    .status-cancelled {
      background: #ffebee;
      color: #c62828;
    }
    
    .supplier-info {
      margin-bottom: 1rem;
      padding: 0.75rem;
      background: #f9f9f9;
      border-radius: 6px;
    }
    
    .verified-badge {
      background: #4caf50;
      color: white;
      padding: 2px 6px;
      border-radius: 3px;
      font-size: 0.75rem;
      margin-left: 0.5rem;
    }
    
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
    
    .order-item:last-child {
      border-bottom: none;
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
      margin-bottom: 0.25rem;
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
    }
    
    .empty-state p {
      font-size: 1.25rem;
      color: #666;
      margin-bottom: 2rem;
    }
  `]
})
export class OrderListComponent implements OnInit {
  private orderService = inject(OrderService);

  orders: Order[] = [];
  loading = false;

  ngOnInit() {
    this.loadOrders();
  }

  loadOrders() {
    this.loading = true;
    this.orderService.getMyOrders().subscribe({
      next: (orders) => {
        this.orders = orders;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading orders', error);
        this.loading = false;
      }
    });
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
