package com.workflowhub.backend.Config;
import com.workflowhub.backend.Entities.Role;
import com.workflowhub.backend.Entities.User;
import com.workflowhub.backend.Repositories.RoleRepository;
import com.workflowhub.backend.Repositories.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Set;

// Initialise les données au démarrage (rôles + admin par défaut)
@Configuration
public class JwtConfig {

    @Bean
    public CommandLineRunner initData(RoleRepository roleRepo,
                                      UserRepository userRepo,
                                      PasswordEncoder passwordEncoder) {
        return args -> {
            // Créer les rôles si inexistants
            if (roleRepo.findByName(Role.RoleName.ROLE_ADMIN).isEmpty()) {
                roleRepo.save(new Role(Role.RoleName.ROLE_ADMIN));
            }
            if (roleRepo.findByName(Role.RoleName.ROLE_USER).isEmpty()) {
                roleRepo.save(new Role(Role.RoleName.ROLE_USER));
            }

            // Créer un admin par défaut si aucun user n'existe
            if (userRepo.count() == 0) {
                Role adminRole = roleRepo.findByName(Role.RoleName.ROLE_ADMIN).get();
                User admin = User.builder()
                        .username("admin")
                        .email("admin@app.com")
                        .password(passwordEncoder.encode("Admin@1234"))
                        .roles(Set.of(adminRole))
                        .build();
                userRepo.save(admin);
                System.out.println("Admin créé : admin / Admin@1234");
            }
        };
    }
}

