package com.workflowhub.backend.Services;

import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Service
public class N8nService {

    private final RestTemplate restTemplate;

    public N8nService() {
        this.restTemplate = new RestTemplate();
    }

    // POST — CRM, congé, workflows avec payload
    public Map<String, Object> triggerWebhook(String webhookUrl, Map<String, Object> payload) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            Map<String, Object> body = payload.isEmpty()
                    ? Map.of("source", "spring-app", "timestamp", System.currentTimeMillis())
                    : payload;

            HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);

            // Récupère en String brute
            ResponseEntity<String> response = restTemplate.exchange(
                    webhookUrl, HttpMethod.POST, request, String.class
            );

            return parseResponse(response.getBody());

        } catch (Exception e) {
            throw new RuntimeException("Failed to trigger webhook: " + e.getMessage());
        }
    }

    // GET — webhooks lecture seule (leave-stats)
    public Map<String, Object> getWebhook(String webhookUrl) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setAccept(List.of(MediaType.APPLICATION_JSON));

            HttpEntity<Void> request = new HttpEntity<>(headers);

            ResponseEntity<String> response = restTemplate.exchange(
                    webhookUrl, HttpMethod.GET, request, String.class
            );

            return parseResponse(response.getBody());

        } catch (Exception e) {
            throw new RuntimeException("Failed to get webhook: " + e.getMessage());
        }
    }

    // Parse String → Map, gère tableau [{}] et objet {}
    @SuppressWarnings("unchecked")
    private Map<String, Object> parseResponse(String body) {
        if (body == null || body.isBlank())
            return Map.of("result", "ok");

        try {
            // Utilise le parser JSON de Spring (déjà disponible via spring-boot-starter-web)
            org.springframework.boot.json.JsonParser parser =
                    org.springframework.boot.json.JsonParserFactory.getJsonParser();

            body = body.trim();

            // Tableau JSON → prend le premier élément
            if (body.startsWith("[")) {
                List<Object> list = parser.parseList(body);
                if (list.isEmpty()) return Map.of("result", "ok");
                Object first = list.get(0);
                if (first instanceof Map) return (Map<String, Object>) first;
                return Map.of("result", first.toString());
            }

            // Objet JSON → retourne directement
            return parser.parseMap(body);

        } catch (Exception e) {
            return Map.of("result", body);
        }
    }
}