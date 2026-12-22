package com.workflowhub.backend.Services;

import com.workflowhub.backend.DTO.ChatMessage;
import com.workflowhub.backend.Repositories.FaqRepository;
import lombok.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.restclient.RestTemplateBuilder;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import java.time.Duration;
import java.util.stream.Collectors;
import java.util.*;

@Service
public class ChatbotService {

    @Value("${gemini.api-key}")
    private String apiKey;

    private final RestTemplate restTemplate;
    private final DatabaseQueryService databaseQueryService;

    private static final String GEMINI_URL =
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";
    private static final int MAX_TOOL_CALLS = 5;

    public ChatbotService(RestTemplateBuilder builder, DatabaseQueryService databaseQueryService) {
        this.restTemplate = builder
                .connectTimeout(Duration.ofSeconds(10))
                .readTimeout(Duration.ofSeconds(25))
                .build();
        this.databaseQueryService = databaseQueryService;
    }

    public String ask(String userMessage, List<ChatMessage> history) {
        String systemPrompt = """
            You are the internal assistant for AutoEntreprise, a business automation platform.
            Always answer in English, clearly and concisely.
            Use the queryTable tool to fetch real, up-to-date data from the database whenever
            the user asks about leads, tasks, workflows, products, users, or company procedures.
            Never invent information. If a query returns no data, say so honestly.
            Format lists and numbers clearly for the user.
            """;

        List<Map<String, Object>> contents = new ArrayList<>();
        if (history != null) {
            for (ChatMessage m : history) {
                String role = "assistant".equals(m.getRole()) ? "model" : "user";
                contents.add(Map.of("role", role, "parts", List.of(Map.of("text", m.getContent()))));
            }
        }
        contents.add(Map.of("role", "user", "parts", List.of(Map.of("text", userMessage))));

        int toolCallCount = 0;

        while (toolCallCount < MAX_TOOL_CALLS) {
            Map<String, Object> body = new HashMap<>();
            body.put("contents", contents);
            body.put("systemInstruction", Map.of("parts", List.of(Map.of("text", systemPrompt))));
            body.put("tools", List.of(Map.of("functionDeclarations", GeminiTools.getFunctionDeclarations())));

            Map<String, Object> responseBody = callGemini(body);

            List<Map<String, Object>> candidates = (List<Map<String, Object>>) responseBody.get("candidates");
            Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
            List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");

            Map<String, Object> functionCallPart = null;
            String textResponse = null;

            for (Map<String, Object> part : parts) {
                if (part.containsKey("functionCall")) {
                    functionCallPart = (Map<String, Object>) part.get("functionCall");
                } else if (part.containsKey("text")) {
                    textResponse = (String) part.get("text");
                }
            }

            if (functionCallPart != null) {
                contents.add(Map.of("role", "model", "parts", List.of(Map.of("functionCall", functionCallPart))));

                String functionName = (String) functionCallPart.get("name");
                Map<String, Object> args = (Map<String, Object>) functionCallPart.getOrDefault("args", Map.of());

                Object result = executeFunction(functionName, args);

                contents.add(Map.of(
                        "role", "user",
                        "parts", List.of(Map.of(
                                "functionResponse", Map.of("name", functionName, "response", Map.of("result", result))
                        ))
                ));

                toolCallCount++;
                continue;
            }

            return textResponse != null ? textResponse : "Sorry, I couldn't generate a response.";
        }

        return "Sorry, the request was too complex. Please try a simpler question.";
    }

    private Object executeFunction(String name, Map<String, Object> args) {
        try {
            if ("queryTable".equals(name)) {
                String table = (String) args.get("table");
                Map<String, Object> filters = (Map<String, Object>) args.get("filters");
                return databaseQueryService.queryTable(table, filters);
            }
            return "Unknown function: " + name;
        } catch (Exception e) {
            System.err.println("Erreur exécution fonction " + name + ": " + e.getMessage());
            return "Error retrieving data: " + e.getMessage();
        }
    }

    private Map<String, Object> callGemini(Map<String, Object> body) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        String urlWithKey = GEMINI_URL + "?key=" + apiKey;
        HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);

        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(urlWithKey, request, Map.class);
            return response.getBody();
        } catch (Exception e) {
            System.err.println("Erreur appel Gemini: " + e.getMessage());
            throw new RuntimeException("Impossible de contacter l'assistant IA: " + e.getMessage(), e);
        }
    }
}