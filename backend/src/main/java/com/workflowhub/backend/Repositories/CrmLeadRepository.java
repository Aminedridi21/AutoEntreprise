package com.workflowhub.backend.Repositories;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;

@Repository
public class CrmLeadRepository {

    private final JdbcTemplate crmJdbcTemplate;

    public CrmLeadRepository(
            @Qualifier("crmJdbcTemplate") JdbcTemplate crmJdbcTemplate) {
        this.crmJdbcTemplate = crmJdbcTemplate;
    }

    public List<Map<String, Object>> findAll() {
        return crmJdbcTemplate.queryForList(
                "SELECT * FROM crm_leads ORDER BY date_creation DESC"
        );
    }

    public List<Map<String, Object>> findActive() {
        return crmJdbcTemplate.queryForList(
                "SELECT * FROM crm_leads WHERE actif = true ORDER BY date_creation DESC"
        );
    }
}