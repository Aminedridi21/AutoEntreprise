import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface LeaveStats {
  summary: {
    total: number;
    approved: number;
    refused: number;
    pending: number;
    draft: number;
  };
  by_leave_type: {
    [key: string]: {
      approved: number;
      refused: number;
      pending: number;
      days_used: number;
    };
  };
  balances: {
    employee: string;
    leave_type: string;
    allocated: number;
    used: number;
    remaining: number;
  }[];
  generated_at: string;
}

@Injectable({ providedIn: 'root' })
export class LeaveStatsService {

  private api = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  // ✅ GET /api/workflows/{id}/stats — pas POST /execute
  getStats(workflowId: number): Observable<LeaveStats> {
    return this.http
      .get<any>(`${this.api}/workflows/${workflowId}/stats`)
      .pipe(
        map(res => {
          console.log('RAW leave-stats response:', res);

          // Forme 1 — tableau → prend le premier élément
          if (Array.isArray(res)) return res[0] as LeaveStats;

          // Forme 2 — encapsulé dans data
          if (res?.data) return res.data as LeaveStats;

          // Forme 3 — direct
          return res as LeaveStats;
        })
      );
  }
}