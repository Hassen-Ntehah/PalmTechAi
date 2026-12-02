package com.palmtech.orchestrator.controller;

import com.palmtech.orchestrator.dto.AuthResponse;
import com.palmtech.orchestrator.dto.SigninRequest;
import com.palmtech.orchestrator.dto.SignupRequest;
import com.palmtech.orchestrator.model.User;
import com.palmtech.orchestrator.repository.UserRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthController(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping({"/signup", "/register"})
    public ResponseEntity<AuthResponse> signup(@Valid @RequestBody SignupRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();

        if (userRepository.existsByEmail(normalizedEmail)) {
            return ResponseEntity
                .status(HttpStatus.CONFLICT)
                .body(new AuthResponse(false, "An account with email " + normalizedEmail + " already exists."));
        }

        // Application is dedicated exclusively to date palm farmers
        String role = "ROLE_FARMER";

        String encodedPassword = passwordEncoder.encode(request.getPassword());

        User newUser = new User(
            request.getFullName().trim(),
            normalizedEmail,
            encodedPassword,
            role
        );

        User savedUser = userRepository.save(newUser);

        AuthResponse response = new AuthResponse(
            true,
            "Account successfully created!",
            savedUser.getId(),
            savedUser.getEmail(),
            savedUser.getFullName(),
            savedUser.getRole(),
            savedUser.getCreatedAt()
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping({"/signin", "/login"})
    public ResponseEntity<AuthResponse> signin(@Valid @RequestBody SigninRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();

        Optional<User> userOpt = userRepository.findByEmail(normalizedEmail);
        if (userOpt.isEmpty() || !passwordEncoder.matches(request.getPassword(), userOpt.get().getPasswordHash())) {
            return ResponseEntity
                .status(HttpStatus.UNAUTHORIZED)
                .body(new AuthResponse(false, "Invalid email or password."));
        }

        User user = userOpt.get();
        AuthResponse response = new AuthResponse(
            true,
            "Sign in successful!",
            user.getId(),
            user.getEmail(),
            user.getFullName(),
            user.getRole(),
            user.getCreatedAt()
        );

        return ResponseEntity.ok(response);
    }
}
