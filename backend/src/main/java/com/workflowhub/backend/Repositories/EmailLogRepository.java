
package com.workflowhub.backend.Repositories;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;

@Repository
public class EmailLogRepository {

    private final JdbcTemplate crmJdbcTemplate;

    public EmailLogRepository(
            @Qualifier("crmJdbcTemplate") JdbcTemplate crmJdbcTemplate) {
        this.crmJdbcTemplate = crmJdbcTemplate;
    }

    public List<Map<String, Object>> findAll() {
        return crmJdbcTemplate.queryForList(
                "SELECT * FROM email_logs ORDER BY created_at DESC"
        );
    }

    public List<Map<String, Object>> findByStatus(String status) {
        return crmJdbcTemplate.queryForList(
                "SELECT * FROM email_logs WHERE status = ? ORDER BY created_at DESC",
                status
        );
    }

    public Map<String, Object> findById(Long id) {
        List<Map<String, Object>> results = crmJdbcTemplate.queryForList(
                "SELECT * FROM email_logs WHERE id = ?",
                id
        );
        return results.isEmpty() ? null : results.get(0);
    }
}