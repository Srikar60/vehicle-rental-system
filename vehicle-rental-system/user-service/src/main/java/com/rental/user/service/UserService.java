package com.rental.user.service;

import com.rental.user.exception.AuthException;
import com.rental.user.entity.User;
import com.rental.user.repository.UserRepository;
import com.rental.user.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;
    private final BCryptPasswordEncoder passwordEncoder;

    public User register(User user) {
        if (userRepository.findByEmail(user.getEmail()).isPresent()) {
            throw new RuntimeException("Email already registered");
        }
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        return userRepository.save(user);
    }

    public Map<String, Object> login(Map<String, String> credentials) {
        String email = credentials.get("email");
        String password = credentials.get("password");

        if (email == null || password == null) {
            throw new AuthException("Email and password are required");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new AuthException("No account found with this email. Please register first."));

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new AuthException("Invalid password");
        }

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole(), user.getId());
        return Map.of("token", token, "userId", user.getId(), "role", user.getRole());
    }

    public User findById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));
    }

    public java.util.List<User> findAll() {
        return userRepository.findAll();
    }

    public java.util.List<User> findAllCustomers() {
        return userRepository.findByRole("CUSTOMER");
    }
}
