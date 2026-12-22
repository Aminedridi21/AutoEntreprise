package com.workflowhub.backend.Services;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class DatabaseQueryService {

    private final JdbcTemplate jdbcTemplate;
    private static final int MAX_RESULTS = 20;

    public DatabaseQueryService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public Object queryTable(String table, Map<String, Object> filters) {
        if (!DatabaseAccessConfig.isTableAllowed(table)) {
            return "Error: table '" + table + "' is not accessible.";
        }

        List<String> allowedColumns = DatabaseAccessConfig.getAllowedColumns(table);
        // on entoure chaque colonne de guillemets doubles pour éviter les conflits avec les mots réservés
        String columnsSql = allowedColumns.stream()
                .map(c -> "\"" + c + "\"")
                .collect(Collectors.joining(", "));

        StringBuilder sql = new StringBuilder("SELECT " + columnsSql + " FROM \"" + table + "\"");
        List<Object> params = new ArrayList<>();

        if (filters != null && !filters.isEmpty()) {
            List<String> conditions = new ArrayList<>();
            for (Map.Entry<String, Object> entry : filters.entrySet()) {
                String column = entry.getKey();
                if (!DatabaseAccessConfig.isColumnAllowed(table, column)) {
                    continue;
                }
                conditions.add("\"" + column + "\" = ?");
                params.add(entry.getValue());
            }
            if (!conditions.isEmpty()) {
                sql.append(" WHERE ").append(String.join(" AND ", conditions));
            }
        }

        sql.append(" LIMIT ").append(MAX_RESULTS);

        System.out.println("SQL: " + sql);
        System.out.println("Params: " + params);

        try {
            return jdbcTemplate.queryForList(sql.toString(), params.toArray());
        } catch (Exception e) {
            System.err.println("Erreur requête table " + table + ": " + e.getMessage());
            if (e.getCause() != null) {
                System.err.println("Cause racine: " + e.getCause().getMessage());
            }
            e.printStackTrace();
            return "Error querying data: " + e.getMessage();
        }
    }
}