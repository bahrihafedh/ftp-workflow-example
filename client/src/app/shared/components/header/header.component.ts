import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <header class="header">
      <div class="container">
        <nav class="nav">
          <div class="nav-brand">
            <a routerLink="/" class="logo">B2B Marketplace</a>
          </div>
          
          <div class="nav-links">
            <a routerLink="/products" class="nav-link">Products</a>
            
            @if (authService.isAuthenticated()) {
              @if (authService.isSupplier()) {
                <a routerLink="/supplier" class="nav-link">My Products</a>
              }
              <a routerLink="/orders" class="nav-link">Orders</a>
              <a routerLink="/cart" class="nav-link cart-link">
                Cart
                @if (cartService.cart()?.items.length) {
                  <span class="cart-badge">{{ cartService.cart()!.items.length }}</span>
                }
              </a>
              <div class="user-menu">
                <span class="user-name">{{ authService.currentUser()?.firstName }}</span>
                <button (click)="logout()" class="btn btn-outline btn-sm">Logout</button>
              </div>
            } @else {
              <a routerLink="/login" class="nav-link">Login</a>
              <a routerLink="/register" class="btn btn-primary btn-sm">Register</a>
            }
          </div>
        </nav>
      </div>
    </header>
  `,
  styles: [`
    .header {
      background: white;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      position: sticky;
      top: 0;
      z-index: 1000;
    }
    
    .nav {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem 0;
    }
    
    .logo {
      font-size: 1.5rem;
      font-weight: bold;
      color: #ff6b35;
      text-decoration: none;
    }
    
    .nav-links {
      display: flex;
      align-items: center;
      gap: 1.5rem;
    }
    
    .nav-link {
      color: #333;
      text-decoration: none;
      font-weight: 500;
      transition: color 0.3s;
    }
    
    .nav-link:hover {
      color: #ff6b35;
    }
    
    .cart-link {
      position: relative;
    }
    
    .cart-badge {
      position: absolute;
      top: -8px;
      right: -8px;
      background: #ff6b35;
      color: white;
      border-radius: 50%;
      width: 20px;
      height: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
    }
    
    .user-menu {
      display: flex;
      align-items: center;
      gap: 1rem;
    }
    
    .user-name {
      font-weight: 500;
    }
    
    .btn-sm {
      padding: 6px 12px;
      font-size: 12px;
    }
  `]
})
export class HeaderComponent {
  authService = inject(AuthService);
  cartService = inject(CartService);
  router = inject(Router);

  constructor() {
    if (this.authService.isAuthenticated()) {
      this.cartService.getCart().subscribe();
    }
  }

  logout() {
    this.authService.logout();
  }
}
