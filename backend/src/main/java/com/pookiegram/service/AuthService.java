package com.pookiegram.service;

import com.pookiegram.dto.*;
import com.pookiegram.model.User;
import com.pookiegram.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.*;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository        userRepository;
    private final PasswordEncoder       passwordEncoder;
    private final JwtService            jwtService;
    private final AuthenticationManager authManager;
    private final UserDetailsService    userDetailsService;

    public AuthResponse register(RegisterRequest req) {
        if (userRepository.existsByUsername(req.getUsername()))
            throw new IllegalArgumentException("Username already taken");
        if (userRepository.existsByEmail(req.getEmail()))
            throw new IllegalArgumentException("Email already registered");

        User user = User.builder()
            .username(req.getUsername())
            .email(req.getEmail())
            .fullName(req.getFullName())
            .password(passwordEncoder.encode(req.getPassword()))
            .build();

        userRepository.save(user);

        UserDetails details = userDetailsService.loadUserByUsername(user.getUsername());
        String token = jwtService.generateToken(details);

        return AuthResponse.builder()
            .token(token)
            .user(mapUser(user, 0, 0, 0, false))
            .build();
    }

    public AuthResponse login(AuthRequest req) {
        authManager.authenticate(
            new UsernamePasswordAuthenticationToken(req.getUsername(), req.getPassword())
        );

        // Fixed: Explicitly handle the supplier wrapper syntax for the custom User entity mapping
        User user = userRepository.findByUsername(req.getUsername())
            .orElseThrow(() -> new UsernameNotFoundException("User not found: " + req.getUsername()));

        UserDetails details = userDetailsService.loadUserByUsername(user.getUsername());
        String token = jwtService.generateToken(details);

        return AuthResponse.builder()
            .token(token)
            .user(mapUser(user, 0, 0, 0, false))
            .build();
    }

    private UserResponse mapUser(User u, long posts, long followers, long following, boolean followedByMe) {
        return UserResponse.builder()
            .id(u.getId())
            .username(u.getUsername())
            .email(u.getEmail())
            .fullName(u.getFullName())
            .bio(u.getBio())
            .avatarUrl(u.getAvatarUrl())
            .postCount(posts)
            .followerCount(followers)
            .followingCount(following)
            .followedByMe(followedByMe)
            .createdAt(u.getCreatedAt())
            .build();
    }
}
