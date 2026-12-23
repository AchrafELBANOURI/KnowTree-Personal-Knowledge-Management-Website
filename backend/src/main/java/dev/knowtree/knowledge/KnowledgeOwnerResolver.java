package dev.knowtree.knowledge;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class KnowledgeOwnerResolver {
    private final JdbcTemplate jdbc;
    private final PasswordEncoder encoder;
    private final String configuredUsername;
    private final String configuredPassword;

    public KnowledgeOwnerResolver(JdbcTemplate jdbc, PasswordEncoder encoder,
        @Value("${KNOWTREE_AUTH_USERNAME}") String configuredUsername,
        @Value("${KNOWTREE_AUTH_PASSWORD}") String configuredPassword) {
        this.jdbc = jdbc;
        this.encoder = encoder;
        this.configuredUsername = configuredUsername;
        this.configuredPassword = configuredPassword;
    }

    public java.util.UUID resolve(Authentication authentication) {
        var username = authentication.getName();
        if (!configuredUsername.equals(username)) throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND);
        var existing = jdbc.query("SELECT id FROM users WHERE username = ?", (resultSet, rowNumber) -> resultSet.getObject("id", java.util.UUID.class), username);
        if (!existing.isEmpty()) return existing.get(0);
        jdbc.update("INSERT INTO users (username, password_hash) VALUES (?, ?) ON CONFLICT (username) DO NOTHING", username, encoder.encode(configuredPassword));
        return jdbc.queryForObject("SELECT id FROM users WHERE username = ?", java.util.UUID.class, username);
    }
}
