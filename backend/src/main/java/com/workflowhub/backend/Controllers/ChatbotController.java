package com.workflowhub.backend.Controllers;


import com.workflowhub.backend.DTO.ChatRequest;
import com.workflowhub.backend.DTO.ChatResponse;
import com.workflowhub.backend.Services.ChatbotService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/chatbot")
@CrossOrigin(origins = "http://localhost:4200")
public class ChatbotController {

    private final ChatbotService chatbotService;

    public ChatbotController(ChatbotService chatbotService) {
        this.chatbotService = chatbotService;
    }


    @PostMapping("/ask")
    public ResponseEntity<ChatResponse> ask(@RequestBody ChatRequest request) {
        try {
            String answer = chatbotService.ask(request.getMessage(), request.getHistory());
            return ResponseEntity.ok(new ChatResponse(answer));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(new ChatResponse("Erreur: " + e.getMessage()));
        }
    }
}