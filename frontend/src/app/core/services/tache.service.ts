import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Tache } from '../models/tache.model';


@Injectable({ providedIn: 'root' })
export class TacheService {
    
  private apiUrl = `http://localhost:8080/api/taches`;
  constructor(private http: HttpClient) {}

  getAll(): Observable<Tache[]> {
    return this.http.get<Tache[]>(this.apiUrl);
  }

  getByUser(userId: number): Observable<Tache[]> {
    return this.http.get<Tache[]>(`${this.apiUrl}/user/${userId}`);
  }

  getByLead(leadId: number): Observable<Tache[]> {
    return this.http.get<Tache[]>(`${this.apiUrl}/lead/${leadId}`);
  }

  create(tache: Tache): Observable<Tache> {
    return this.http.post<Tache>(this.apiUrl, tache);
  }

  update(id: number, tache: Partial<Tache>): Observable<Tache> {
    return this.http.put<Tache>(`${this.apiUrl}/${id}`, tache);
  }

  updateStatut(id: number, statut: string): Observable<Tache> {
    return this.http.patch<Tache>(`${this.apiUrl}/${id}/statut`, { statut });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}