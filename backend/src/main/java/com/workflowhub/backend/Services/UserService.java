package com.workflowhub.backend.Services;


import com.workflowhub.backend.Entities.*;
import com.workflowhub.backend.Repositories.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Set;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepo, RoleRepository roleRepo, PasswordEncoder encoder) {
        this.userRepository = userRepo;
        this.roleRepository = roleRepo;
        this.passwordEncoder = encoder;
    }

    // Inscription d'un nouvel utilisateur avec rôle USER par défaut
    public User register(String username, String email, String password) {
        if (userRepository.existsByUsername(username))
            throw new RuntimeException("Username already taken");
        if (userRepository.existsByEmail(email))
            throw new RuntimeException("Email already in use");

        Role userRole = roleRepository.findByName(Role.RoleName.ROLE_USER)
                .orElseThrow(() -> new RuntimeException("Role USER not found"));


        User user = User.builder()
                .username(username)
                .email(email)
                .password(passwordEncoder.encode(password))
                .roles(Set.of(userRole))
                .enabled(true)
                .build();
        return userRepository.save(user);
    }

    // Liste tous les utilisateurs (admin)
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    // Récupérer un user par ID
    public User getUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
    // Modifier un utilisateur existant
    public User updateUser(Long userId, String username, String email, String password) {
        User user = getUserById(userId);

        if (username != null && !username.isBlank()) {
            if (!username.equals(user.getUsername()) && userRepository.existsByUsername(username))
                throw new RuntimeException("Username already taken");
            user.setUsername(username);
        }

        if (email != null && !email.isBlank()) {
            if (!email.equals(user.getEmail()) && userRepository.existsByEmail(email))
                throw new RuntimeException("Email already in use");
            user.setEmail(email);
        }

        if (password != null && !password.isBlank()) {
            user.setPassword(passwordEncoder.encode(password));
        }

        return userRepository.save(user);
    }

    // Changer le rôle d'un utilisateur
    public User updateRole(Long userId, Role.RoleName roleName) {
        User user = getUserById(userId);
        Role role = roleRepository.findByName(roleName)
                .orElseThrow(() -> new RuntimeException("Role not found"));
        user.setRoles(Set.of(role));
        return userRepository.save(user);
    }

    // Activer / désactiver un compte
    public User toggleUserStatus(Long userId) {
        User user = getUserById(userId);
        user.setEnabled(!user.isEnabled());
        return userRepository.save(user);
    }

    // Supprimer un utilisateur
    public void deleteUser(Long userId) {
        userRepository.deleteById(userId);
    }
}