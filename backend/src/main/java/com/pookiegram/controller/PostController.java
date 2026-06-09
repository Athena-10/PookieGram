package com.pookiegram.controller;

import com.pookiegram.dto.*;
import com.pookiegram.service.PostService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/posts")
@RequiredArgsConstructor
public class PostController {

    private final PostService postService;

    /* ─── Feed (requires auth) ─── */
    @GetMapping("/feed")
    public ResponseEntity<Page<PostResponse>> getFeed(
        @AuthenticationPrincipal UserDetails principal,
        @RequestParam(defaultValue = "0")  int page,
        @RequestParam(defaultValue = "10") int size
    ) {
        return ResponseEntity.ok(postService.getFeed(principal.getUsername(), page, size));
    }

    /* ─── All posts ─── */
    @GetMapping
    public ResponseEntity<Page<PostResponse>> getAll(
        @AuthenticationPrincipal UserDetails principal,
        @RequestParam(defaultValue = "0")  int page,
        @RequestParam(defaultValue = "12") int size
    ) {
        String viewer = principal != null ? principal.getUsername() : null;
        return ResponseEntity.ok(postService.getAll(viewer, page, size));
    }

    /* ─── By user ─── */
    @GetMapping("/user/{username}")
    public ResponseEntity<Page<PostResponse>> getByUser(
        @PathVariable String username,
        @AuthenticationPrincipal UserDetails principal,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "9") int size
    ) {
        String viewer = principal != null ? principal.getUsername() : null;
        return ResponseEntity.ok(postService.getByUser(username, viewer, page, size));
    }

    /* ─── Single post ─── */
    @GetMapping("/{id}")
    public ResponseEntity<PostResponse> getById(
        @PathVariable Long id,
        @AuthenticationPrincipal UserDetails principal
    ) {
        String viewer = principal != null ? principal.getUsername() : null;
        return ResponseEntity.ok(postService.getById(id, viewer));
    }

    /* ─── Search ─── */
    @GetMapping("/search")
    public ResponseEntity<Page<PostResponse>> search(
        @RequestParam("q") String query,
        @AuthenticationPrincipal UserDetails principal,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "9") int size
    ) {
        String viewer = principal != null ? principal.getUsername() : null;
        return ResponseEntity.ok(postService.search(query, viewer, page, size));
    }

    /* ─── CREATE ─── */
    @PostMapping
    public ResponseEntity<PostResponse> create(
        @Valid @RequestBody PostRequest req,
        @AuthenticationPrincipal UserDetails principal
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(postService.create(req, principal.getUsername()));
    }

    /* ─── UPDATE ─── */
    @PutMapping("/{id}")
    public ResponseEntity<PostResponse> update(
        @PathVariable Long id,
        @Valid @RequestBody PostRequest req,
        @AuthenticationPrincipal UserDetails principal
    ) {
        return ResponseEntity.ok(postService.update(id, req, principal.getUsername()));
    }

    /* ─── DELETE ─── */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
        @PathVariable Long id,
        @AuthenticationPrincipal UserDetails principal
    ) {
        postService.delete(id, principal.getUsername());
        return ResponseEntity.noContent().build();
    }

    /* ─── Toggle WOW ─── */
    @PostMapping("/{id}/wow")
    public ResponseEntity<Map<String, Object>> toggleWow(
        @PathVariable Long id,
        @AuthenticationPrincipal UserDetails principal
    ) {
        boolean wowed = postService.toggleWow(id, principal.getUsername());
        return ResponseEntity.ok(Map.of("wowed", wowed));
    }

    /* ─── Get comments ─── */
    @GetMapping("/{id}/comments")
    public ResponseEntity<List<CommentResponse>> getComments(
        @PathVariable Long id,
        @RequestParam(defaultValue = "0")  int page,
        @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(postService.getComments(id, page, size));
    }

    /* ─── Add comment ─── */
    @PostMapping("/{id}/comments")
    public ResponseEntity<CommentResponse> addComment(
        @PathVariable Long id,
        @Valid @RequestBody CommentRequest req,
        @AuthenticationPrincipal UserDetails principal
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(postService.addComment(id, principal.getUsername(), req.getText()));
    }

    /* ─── Delete comment ─── */
    @DeleteMapping("/{postId}/comments/{commentId}")
    public ResponseEntity<Void> deleteComment(
        @PathVariable Long postId,
        @PathVariable Long commentId,
        @AuthenticationPrincipal UserDetails principal
    ) {
        postService.deleteComment(postId, commentId, principal.getUsername());
        return ResponseEntity.noContent().build();
    }
}
