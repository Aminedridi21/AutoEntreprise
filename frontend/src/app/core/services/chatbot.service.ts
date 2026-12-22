// chatbot.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

@Injectable({ providedIn: 'root' })
export class ChatbotService {
  private apiUrl = 'http://localhost:8080/api/chatbot/ask';

  constructor(private http: HttpClient) {}

  ask(message: string, history: ChatMessage[]): Observable<{ answer: string }> {
    return this.http.post<{ answer: string }>(this.apiUrl, { message, history });
  }
}