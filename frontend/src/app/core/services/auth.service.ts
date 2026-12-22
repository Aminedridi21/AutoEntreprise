import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { AuthResponse, LoginRequest, SignupRequest } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthService {

  private apiUrl = 'http://localhost:8080/api/auth';

  // Signal réactif pour l'état de connexion
  isLoggedIn = signal<boolean>(this.hasToken());
  currentUser = signal<string | null>(this.getUsername());
  userRoles = signal<string[]>(this.getRoles());

  constructor(private http: HttpClient, private router: Router) {}

  login(request: LoginRequest) {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, request).pipe(
      tap(response => {
        localStorage.setItem('token', response.token);
        localStorage.setItem('username', response.username);
        const roles = response.roles.map(r => r.authority);
        localStorage.setItem('roles', JSON.stringify(roles));

        // Mettre à jour les signals
        this.isLoggedIn.set(true);
        this.currentUser.set(response.username);
        this.userRoles.set(roles);
      })
    );
  }

  signup(request: SignupRequest) {
    return this.http.post(`${this.apiUrl}/signup`, request);
  }

  logout() {
    localStorage.clear();
    this.isLoggedIn.set(false);
    this.currentUser.set(null);
    this.userRoles.set([]);
    this.router.navigate(['/login']);
  }

  isAdmin(): boolean {
    return this.userRoles().includes('ROLE_ADMIN');
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  private hasToken(): boolean {
    return !!localStorage.getItem('token');
  }

  private getUsername(): string | null {
    return localStorage.getItem('username');
  }

  private getRoles(): string[] {
    const roles = localStorage.getItem('roles');
    return roles ? JSON.parse(roles) : [];
  }
  
}