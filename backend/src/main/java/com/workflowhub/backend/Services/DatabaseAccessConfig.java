package com.workflowhub.backend.Services;

import java.util.*;

public class DatabaseAccessConfig {

    public static final Map<String, List<String>> ALLOWED_TABLES = Map.of(
            "crm_leads", List.of("id", "nom", "prenom", "email", "telephone", "entreprise",
                    "statut", "score", "source_lead", "responsable", "date_creation",
                    "dernier_contact", "prochaine_action", "priorite", "categorie",
                    "localisation", "actif", "notes", "nombre_achats", "description",
                    "niveau_interet", "resume_ia", "analyse"),
            "tache", List.of("id", "description", "statut", "offre_reference", "lead_id", "user_id"),
            "workflows", List.of("id", "name", "description", "type", "active"),
            "produit", List.of("id", "nom", "type", "prix", "description", "reference", "stock"),
            "faq_entries", List.of("id", "question", "answer", "category"),
            "users", List.of("id", "username", "email", "enabled")
    );

    public static boolean isTableAllowed(String table) {
        return ALLOWED_TABLES.containsKey(table);
    }

    public static List<String> getAllowedColumns(String table) {
        return ALLOWED_TABLES.getOrDefault(table, List.of());
    }

    public static boolean isColumnAllowed(String table, String column) {
        return getAllowedColumns(table).contains(column);
    }
}