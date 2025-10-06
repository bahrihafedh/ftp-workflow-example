import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CartService } from '../../core/services/cart.service';
import { OrderService } from '../../core/services/order.service';
import { Cart, CartItem } from '../../core/models/cart.model';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="cart-page">
      <div class="container">
        <h1>Shopping Cart</h1>

        @if (cart && cart.items.length > 0) {
          <div class="cart-content">
            <div class="cart-items">
              @for (item of cart.items; track item.id) {
                <div class="cart-item">
                  <img [src]="item.productImage || '/assets/product-placeholder.jpg'" [alt]="item.productName">
                  
                  <div class="item-details">
                    <h3>{{ item.productName }}</h3>
                    <p class="price">\${{ item.price }} per unit</p>
                    <p class="moq">Minimum Order: {{ item.minimumOrderQuantity }}</p>
                  </div>

                  <div class="item-actions">
                    <div class="quantity-control">
                      <button (click)="updateQuantity(item, item.quantity - 1)" [disabled]="item.quantity <= item.minimumOrderQuantity">-</button>
                      <input type="number" [(ngModel)]="item.quantity" (change)="updateQuantity(item, item.quantity)" [min]="item.minimumOrderQuantity">
                      <button (click)="updateQuantity(item, item.quantity + 1)">+</button>
                    </div>
                    
                    <div class="item-total">
                      <span class="label">Subtotal:</span>
                      <span class="amount">\${{ item.subtotal.toFixed(2) }}</span>
                    </div>

                    <button class="btn-remove" (click)="removeItem(item.id)">Remove</button>
                  </div>
                </div>
              }
            </div>

            <div class="cart-summary">
              <h2>Order Summary</h2>
              
              <div class="summary-row">
                <span>Subtotal</span>
                <span>\${{ cart.totalAmount.toFixed(2) }}</span>
              </div>
              
              <div class="summary-row total">
                <span>Total</span>
                <span>\${{ cart.totalAmount.toFixed(2) }}</span>
              </div>

              @if (showCheckoutForm) {
                <div class="checkout-form">
                  <div class="form-group">
                    <label class="form-label">Shipping Address</label>
                    <textarea class="form-control" [(ngModel)]="shippingAddress" rows="3" placeholder="Enter shipping address"></textarea>
                  </div>
                  
                  <div class="form-group">
                    <label class="form-label">Billing Address</label>
                    <textarea class="form-control" [(ngModel)]="billingAddress" rows="3" placeholder="Enter billing address"></textarea>
                  </div>
                  
                  <div class="form-group">
                    <label class="form-label">Notes (Optional)</label>
                    <textarea class="form-control" [(ngModel)]="notes" rows="2" placeholder="Any special instructions"></textarea>
                  </div>

                  <button class="btn btn-primary btn-block" (click)="placeOrder()" [disabled]="!shippingAddress || !billingAddress || placingOrder">
                    {{ placingOrder ? 'Placing Order...' : 'Place Order' }}
                  </button>
                  <button class="btn btn-outline btn-block" (click)="showCheckoutForm = false">Cancel</button>
                </div>
              } @else {
                <button class="btn btn-primary btn-block" (click)="showCheckoutForm = true">
                  Proceed to Checkout
                </button>
              }
            </div>
          </div>
        } @else {
          <div class="empty-cart">
            <p>Your cart is empty</p>
            <a routerLink="/products" class="btn btn-primary">Browse Products</a>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .cart-page {
      padding: 2rem 0;
      min-height: calc(100vh - 70px);
    }
    
    h1 {
      margin-bottom: 2rem;
    }
    
    .cart-content {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 2rem;
    }
    
    .cart-items {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    
    .cart-item {
      background: white;
      padding: 1.5rem;
      border-radius: 8px;
      display: grid;
      grid-template-columns: 100px 1fr auto;
      gap: 1.5rem;
    }
    
    .cart-item img {
      width: 100px;
      height: 100px;
      object-fit: cover;
      border-radius: 8px;
    }
    
    .item-details h3 {
      margin-bottom: 0.5rem;
    }
    
    .price {
      color: #ff6b35;
      font-weight: 500;
      margin-bottom: 0.25rem;
    }
    
    .moq {
      color: #666;
      font-size: 0.875rem;
    }
    
    .item-actions {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 0.5rem;
    }
    
    .quantity-control {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    
    .quantity-control button {
      width: 30px;
      height: 30px;
      border: 1px solid #ddd;
      background: white;
      cursor: pointer;
      border-radius: 4px;
    }
    
    .quantity-control input {
      width: 60px;
      text-align: center;
      border: 1px solid #ddd;
      border-radius: 4px;
      padding: 4px;
    }
    
    .item-total {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
    }
    
    .item-total .label {
      font-size: 0.875rem;
      color: #666;
    }
    
    .item-total .amount {
      font-size: 1.25rem;
      font-weight: bold;
      color: #004e89;
    }
    
    .btn-remove {
      color: #d32f2f;
      background: none;
      border: none;
      cursor: pointer;
      text-decoration: underline;
      font-size: 0.875rem;
    }
    
    .cart-summary {
      background: white;
      padding: 1.5rem;
      border-radius: 8px;
      height: fit-content;
    }
    
    .cart-summary h2 {
      margin-bottom: 1.5rem;
    }
    
    .summary-row {
      display: flex;
      justify-content: space-between;
      padding: 0.75rem 0;
      border-bottom: 1px solid #f0f0f0;
    }
    
    .summary-row.total {
      border-bottom: none;
      border-top: 2px solid #004e89;
      margin-top: 1rem;
      padding-top: 1rem;
      font-size: 1.25rem;
      font-weight: bold;
    }
    
    .checkout-form {
      margin-top: 1.5rem;
    }
    
    .btn-block {
      width: 100%;
      margin-top: 1rem;
    }
    
    .empty-cart {
      text-align: center;
      padding: 4rem 0;
    }
    
    .empty-cart p {
      font-size: 1.25rem;
      color: #666;
      margin-bottom: 2rem;
    }
    
    @media (max-width: 768px) {
      .cart-content {
        grid-template-columns: 1fr;
      }
      
      .cart-item {
        grid-template-columns: 80px 1fr;
      }
      
      .item-actions {
        grid-column: 1 / -1;
        flex-direction: row;
        justify-content: space-between;
      }
    }
  `]
})
export class CartComponent implements OnInit {
  private cartService = inject(CartService);
  private orderService = inject(OrderService);
  private router = inject(Router);

  cart: Cart | null = null;
  showCheckoutForm = false;
  shippingAddress = '';
  billingAddress = '';
  notes = '';
  placingOrder = false;

  ngOnInit() {
    this.loadCart();
  }

  loadCart() {
    this.cartService.getCart().subscribe({
      next: (cart) => this.cart = cart,
      error: (error) => console.error('Error loading cart', error)
    });
  }

  updateQuantity(item: CartItem, newQuantity: number) {
    if (newQuantity < item.minimumOrderQuantity) return;

    this.cartService.updateCartItem(item.id, newQuantity).subscribe({
      next: (cart) => this.cart = cart,
      error: (error) => console.error('Error updating cart', error)
    });
  }

  removeItem(cartItemId: number) {
    if (confirm('Remove this item from cart?')) {
      this.cartService.removeFromCart(cartItemId).subscribe({
        next: (cart) => this.cart = cart,
        error: (error) => console.error('Error removing item', error)
      });
    }
  }

  placeOrder() {
    if (!this.cart || !this.shippingAddress || !this.billingAddress) return;

    this.placingOrder = true;

    const orderRequest = {
      shippingAddress: this.shippingAddress,
      billingAddress: this.billingAddress,
      notes: this.notes,
      items: this.cart.items.map(item => ({
        productId: item.productId,
        quantity: item.quantity
      }))
    };

    this.orderService.createOrder(orderRequest).subscribe({
      next: (order) => {
        this.cartService.clearCart().subscribe();
        this.router.navigate(['/orders']);
      },
      error: (error) => {
        console.error('Error placing order', error);
        this.placingOrder = false;
      }
    });
  }
}
