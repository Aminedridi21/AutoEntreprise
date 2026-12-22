import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { User } from '../models/user.model';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class UserService {

  private apiUrl = 'http://localhost:8080/api/admin';

  constructor(private http: HttpClient) {}

  getAllUsers() {
    return this.http.get<User[]>(`${this.apiUrl}/users`);
  }

  createUser(user: { username: string; email: string; password: string; role: string }) {
    return this.http.post(`${this.apiUrl}/users`, user);
  }

  updateUser(userId: number, user: { username?: string; email?: string; password?: string }) {
    return this.http.put(`${this.apiUrl}/users/${userId}`, user);
  }

  updateRole(userId: number, role: string) {
    return this.http.put(`${this.apiUrl}/users/${userId}/role`, { role });
  }

  toggleStatus(userId: number) {
    return this.http.put(`${this.apiUrl}/users/${userId}/toggle`, {});
  }

  deleteUser(userId: number) {
    return this.http.delete(`${this.apiUrl}/users/${userId}`);
  }

  getMyUser(): Observable<any> {
    return this.http.get<any>('http://localhost:8080/api/user/me');
  }
}