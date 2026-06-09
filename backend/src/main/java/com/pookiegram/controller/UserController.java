package com.pookiegram.controller;

import com.pookiegram.dto.*;
import com.pookiegram.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/{username}")
    public ResponseEntity<UserResponse> getProfile(
        @PathVariable String username,
        @AuthenticationPrincipal UserDetails principal
    ) {
        String viewer = principal != null ? principal.getUsername() : null;
        return ResponseEntity.ok(userService.getProfile(username, viewer));
    }

    @PutMapping("/me")
    public ResponseEntity<UserResponse> updateProfile(
        @Valid @RequestBody UpdateProfileRequest req,
        @AuthenticationPrincipal UserDetails principal
    ) {
        return ResponseEntity.ok(userService.updateProfile(principal.getUsername(), req));
    }

    @GetMapping("/search")
    public ResponseEntity<List<UserResponse>> search(
        @RequestParam("q") String query,
        @AuthenticationPrincipal UserDetails principal,
        @RequestParam(defaultValue = "0")  int page,
        @RequestParam(defaultValue = "10") int size
    ) {
        String viewer = principal != null ? principal.getUsername() : null;
        return ResponseEntity.ok(userService.searchUsers(query, viewer, page, size));
    }

    @GetMapping("/suggested")
    public ResponseEntity<List<UserResponse>> getSuggested(
        @AuthenticationPrincipal UserDetails principal
    ) {
        return ResponseEntity.ok(userService.getSuggested(principal.getUsername()));
    }

    @PostMapping("/{username}/follow")
    public ResponseEntity<Void> follow(
        @PathVariable String username,
        @AuthenticationPrincipal UserDetails principal
    ) {
        userService.follow(principal.getUsername(), username);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @DeleteMapping("/{username}/follow")
    public ResponseEntity<Void> unfollow(
        @PathVariable String username,
        @AuthenticationPrincipal UserDetails principal
    ) {
        userService.unfollow(principal.getUsername(), username);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{username}/followers")
    public ResponseEntity<List<UserResponse>> getFollowers(
        @PathVariable String username,
        @AuthenticationPrincipal UserDetails principal
    ) {
        String viewer = principal != null ? principal.getUsername() : null;
        return ResponseEntity.ok(userService.getFollowers(username, viewer));
    }

    @GetMapping("/{username}/following")
    public ResponseEntity<List<UserResponse>> getFollowing(
        @PathVariable String username,
        @AuthenticationPrincipal UserDetails principal
    ) {
        String viewer = principal != null ? principal.getUsername() : null;
        return ResponseEntity.ok(userService.getFollowing(username, viewer));
    }
}
