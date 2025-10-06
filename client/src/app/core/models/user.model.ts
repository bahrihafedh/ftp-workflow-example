export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  company?: Company;
}

export interface Company {
  id: number;
  name: string;
  description: string;
  logoUrl: string;
  isVerified: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  role: string;
  company?: CompanyRegistration;
}

export interface CompanyRegistration {
  name: string;
  description: string;
  address: string;
  city: string;
  country: string;
  phoneNumber: string;
  email: string;
  type: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}
