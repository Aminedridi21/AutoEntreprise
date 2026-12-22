package com.workflowhub.backend.Services;

import java.util.*;

public class GeminiTools {

    public static List<Map<String, Object>> getFunctionDeclarations() {
        return List.of(
                Map.of(
                        "name", "queryTable",
                        "description", """
    Query data from the AutoEntreprise database. Available tables:
    - crm_leads: sales leads. Valid statut values: 'prospect', 'qualifie', 'converti', 'perdu', 'working'.
      Other columns: nom, prenom, email, telephone, entreprise, score, source_lead, responsable,
      date_creation, dernier_contact, prochaine_action, priorite, categorie, localisation, actif,
      notes, nombre_achats, description, niveau_interet, resume_ia, analyse
    - tache: assigned tasks. Valid statut values: 'creee', 'en_cours', 'fini'.
      Other columns: description, offre_reference, lead_id, user_id
    - workflows: automation workflows (columns: name, description, type, active)
    - produit: products/services catalog. Valid type values: 'produit', 'service'.
      Other columns: nom, prix, description, reference, stock
    - faq_entries: internal FAQ (columns: question, answer, category)
    - users: platform users, no sensitive data (columns: username, email, enabled)

    IMPORTANT: Always call this tool to get real data. Never guess or assume values —
    always call queryTable, even if you think you know the answer.
    Use filters to narrow results (e.g. {"statut": "en_cours"}).
    """,
                        "parameters", Map.of(
                                "type", "OBJECT",
                                "properties", Map.of(
                                        "table", Map.of(
                                                "type", "STRING",
                                                "enum", List.of("crm_leads", "tache", "workflows", "produit", "faq_entries", "users"),
                                                "description", "The table to query"
                                        ),
                                        "filters", Map.of(
                                                "type", "OBJECT",
                                                "description", "Optional filters as key-value pairs matching column names"
                                        )
                                ),
                                "required", List.of("table")
                        )
                )
        );
    }
}