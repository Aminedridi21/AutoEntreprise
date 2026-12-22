package com.workflowhub.backend.Config;

import com.zaxxer.hikari.HikariConfig;
import com.zaxxer.hikari.HikariDataSource;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Lazy;
import org.springframework.jdbc.core.JdbcTemplate;

import javax.sql.DataSource;

@Configuration
public class CrmDataSourceConfig {

    @Value("${crm.datasource.url}")
    private String url;

    @Value("${crm.datasource.username}")
    private String username;

    @Value("${crm.datasource.password}")
    private String password;

    @Bean(name = "crmDataSource")
    @Lazy
    public DataSource crmDataSource() {
        HikariConfig config = new HikariConfig();
        config.setJdbcUrl(url);
        config.setUsername(username);
        config.setPassword(password);
        config.setMaximumPoolSize(5);
        config.setPoolName("CrmPool");
        return new HikariDataSource(config);
    }

    @Bean(name = "crmJdbcTemplate")
    @Lazy
    public JdbcTemplate crmJdbcTemplate(
            @Qualifier("crmDataSource") DataSource dataSource) {
        return new JdbcTemplate(dataSource);
    }
}