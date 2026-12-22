// chatbot-widget.component.ts
import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  ChatbotService,
  ChatMessage
} from '../../../core/services/chatbot.service';

@Component({
  selector: 'app-chatbot-widget',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chatbot-widget.html',
  styleUrl: './chatbot-widget.scss'
})
export class ChatbotWidget {
  isOpen = false;
  userInput = '';
  loading = false;

  messages: ChatMessage[] = [
    {
      role: 'assistant',
      content:
        'Hello 👋 I am the AutoEntreprise assistant. How can I help you?'
    }
  ];

  constructor(
    private chatbotService: ChatbotService,
    private cdr: ChangeDetectorRef
  ) {}

  toggle() {
    this.isOpen = !this.isOpen;
    this.cdr.detectChanges();
  }

  send() {
    const text = this.userInput.trim();

    if (!text || this.loading) return;

    this.messages = [
      ...this.messages,
      {
        role: 'user',
        content: text
      }
    ];

    this.userInput = '';
    this.loading = true;
    this.cdr.detectChanges();

    const historyForApi = this.messages.slice(0, -1);

    console.log('Sending chatbot request:', text);

    this.chatbotService.ask(text, historyForApi).subscribe({
      next: (res) => {
        console.log('Response received:', res);

        this.messages = [
          ...this.messages,
          {
            role: 'assistant',
            content: res.answer
          }
        ];

        this.loading = false;
        this.cdr.detectChanges();
      },

      error: (err) => {
        console.error('Chatbot request error:', err);

        this.messages = [
          ...this.messages,
          {
            role: 'assistant',
            content:
              'Sorry, an error occurred. Please try again later.'
          }
        ];

        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }
}