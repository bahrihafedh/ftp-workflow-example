import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="auth-page">
      <div class="auth-container">
        <div class="card">
          <h2>Register</h2>
          
          @if (errorMessage) {
            <div class="error">{{ errorMessage }}</div>
          }
          
          <form [formGroup]="registerForm" (ngSubmit)="onSubmit()">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">First Name</label>
                <input type="text" class="form-control" formControlName="firstName">
              </div>
              
              <div class="form-group">
                <label class="form-label">Last Name</label>
                <input type="text" class="form-control" formControlName="lastName">
              </div>
            </div>
            
            <div class="form-group">
              <label class="form-label">Email</label>
              <input type="email" class="form-control" formControlName="email">
            </div>
            
            <div class="form-group">
              <label class="form-label">Phone Number</label>
              <input type="tel" class="form-control" formControlName="phoneNumber">
            </div>
            
            <div class="form-group">
              <label class="form-label">Password</label>
              <input type="password" class="form-control" formControlName="password">
            </div>
            
            <div class="form-group">
              <label class="form-label">Role</label>
              <select class="form-control" formControlName="role" (change)="onRoleChange()">
                <option value="Buyer">Buyer</option>
                <option value="Supplier">Supplier</option>
              </select>
            </div>
            
            @if (isSupplier) {
              <div class="company-section">
                <h3>Company Information</h3>
                
                <div class="form-group">
                  <label class="form-label">Company Name</label>
                  <input type="text" class="form-control" formControlName="companyName">
                </div>
                
                <div class="form-group">
                  <label class="form-label">Company Description</label>
                  <textarea class="form-control" formControlName="companyDescription" rows="3"></textarea>
                </div>
                
                <div class="form-row">
                  <div class="form-group">
                    <label class="form-label">City</label>
                    <input type="text" class="form-control" formControlName="companyCity">
                  </div>
                  
                  <div class="form-group">
                    <label class="form-label">Country</label>
                    <input type="text" class="form-control" formControlName="companyCountry">
                  </div>
                </div>
                
                <div class="form-group">
                  <label class="form-label">Company Type</label>
                  <select class="form-control" formControlName="companyType">
                    <option value="Manufacturer">Manufacturer</option>
                    <option value="Wholesaler">Wholesaler</option>
                    <option value="Distributor">Distributor</option>
                  </select>
                </div>
              </div>
            }
            
            <button type="submit" class="btn btn-primary btn-block" [disabled]="!registerForm.valid || loading">
              {{ loading ? 'Registering...' : 'Register' }}
            </button>
          </form>
          
          <p class="auth-footer">
            Already have an account? <a routerLink="/login">Login here</a>
          </p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-page {
      min-height: calc(100vh - 70px);
      padding: 2rem;
    }
    
    .auth-container {
      max-width: 600px;
      margin: 0 auto;
    }
    
    .card h2 {
      text-align: center;
      margin-bottom: 2rem;
      color: #004e89;
    }
    
    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }
    
    .company-section {
      border-top: 2px solid #f0f0f0;
      padding-top: 1.5rem;
      margin-top: 1.5rem;
    }
    
    .company-section h3 {
      margin-bottom: 1rem;
      color: #004e89;
    }
    
    .btn-block {
      width: 100%;
    }
    
    .auth-footer {
      text-align: center;
      margin-top: 1.5rem;
      color: #666;
    }
    
    .auth-footer a {
      color: #ff6b35;
      text-decoration: none;
    }
  `]
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  registerForm: FormGroup;
  loading = false;
  errorMessage = '';
  isSupplier = false;

  constructor() {
    this.registerForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      phoneNumber: ['', Validators.required],
      role: ['Buyer', Validators.required],
      companyName: [''],
      companyDescription: [''],
      companyCity: [''],
      companyCountry: [''],
      companyType: ['Manufacturer']
    });
  }

  onRoleChange() {
    this.isSupplier = this.registerForm.get('role')?.value === 'Supplier';
    
    if (this.isSupplier) {
      this.registerForm.get('companyName')?.setValidators(Validators.required);
      this.registerForm.get('companyCity')?.setValidators(Validators.required);
      this.registerForm.get('companyCountry')?.setValidators(Validators.required);
    } else {
      this.registerForm.get('companyName')?.clearValidators();
      this.registerForm.get('companyCity')?.clearValidators();
      this.registerForm.get('companyCountry')?.clearValidators();
    }
    
    this.registerForm.get('companyName')?.updateValueAndValidity();
    this.registerForm.get('companyCity')?.updateValueAndValidity();
    this.registerForm.get('companyCountry')?.updateValueAndValidity();
  }

  onSubmit() {
    if (this.registerForm.valid) {
      this.loading = true;
      this.errorMessage = '';

      const formValue = this.registerForm.value;
      const request: any = {
        email: formValue.email,
        password: formValue.password,
        firstName: formValue.firstName,
        lastName: formValue.lastName,
        phoneNumber: formValue.phoneNumber,
        role: formValue.role
      };

      if (this.isSupplier) {
        request.company = {
          name: formValue.companyName,
          description: formValue.companyDescription,
          address: '',
          city: formValue.companyCity,
          country: formValue.companyCountry,
          phoneNumber: formValue.phoneNumber,
          email: formValue.email,
          type: formValue.companyType
        };
      }

      this.authService.register(request).subscribe({
        next: () => {
          this.router.navigate(['/']);
        },
        error: (error) => {
          this.errorMessage = error.error.message || 'Registration failed. Please try again.';
          this.loading = false;
        }
      });
    }
  }
}
