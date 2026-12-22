package com.workflowhub.backend.Controllers;


import com.workflowhub.backend.Services.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/user")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    // GET /api/user/me → profil de l'utilisateur connecté
    @GetMapping("/me")
    public ResponseEntity<?> getProfile(Authentication auth) {
        return ResponseEntity.ok(userService.getAllUsers()
                .stream()
                .filter(u -> u.getUsername().equals(auth.getName()))
                .findFirst()
                .orElseThrow());
    }
}
