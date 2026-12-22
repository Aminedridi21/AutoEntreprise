package com.workflowhub.backend.DTO;


import java.util.List;

public class ChatRequest {
    private String message;
    private List<ChatMessage> history; // optionnel, pour le multi-tour

    public ChatRequest() {}

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public List<ChatMessage> getHistory() {
        return history;
    }

    public void setHistory(List<ChatMessage> history) {
        this.history = history;
    }
}