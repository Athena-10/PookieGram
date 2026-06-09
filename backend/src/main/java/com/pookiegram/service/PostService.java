package com.pookiegram.service;

import com.pookiegram.dto.*;
import com.pookiegram.model.*;
import com.pookiegram.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PostService {

    private final PostRepository     postRepository;
    private final UserRepository     userRepository;
    private final ReactionRepository reactionRepository;
    private final CommentRepository  commentRepository;

    /* ─── Helpers ─── */
    private User getUser(String username) {
        return userRepository.findByUsername(username)
            .orElseThrow(() -> new RuntimeException("User not found: " + username));
    }

    private Post getPost(Long id) {
        return postRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Post not found: " + id));
    }

    private PostResponse toResponse(Post p, String viewerUsername) {
        long wowCount  = reactionRepository.countByPostAndType(p, "WOW");
        long commentCount = commentRepository.countByPost(p);
        boolean wowedByMe = false;

        if (viewerUsername != null) {
            userRepository.findByUsername(viewerUsername).ifPresent(viewer ->
                reactionRepository.findByPostAndUserAndType(p, viewer, "WOW")
                    .ifPresent(r -> { /* side-effect captured below */ }));
            wowedByMe = userRepository.findByUsername(viewerUsername)
                .map(viewer -> reactionRepository.existsByPostAndUserAndType(p, viewer, "WOW"))
                .orElse(false);
        }

        return PostResponse.builder()
            .id(p.getId())
            .userId(p.getAuthor().getId())
            .username(p.getAuthor().getUsername())
            .fullName(p.getAuthor().getFullName())
            .authorAvatarUrl(p.getAuthor().getAvatarUrl())
            .imageUrl(p.getImageUrl())
            .caption(p.getCaption())
            .tags(p.getTags())
            .wowCount(wowCount)
            .wowedByMe(wowedByMe)
            .commentCount(commentCount)
            .createdAt(p.getCreatedAt())
            .updatedAt(p.getUpdatedAt())
            .build();
    }

    /* ─── Feed ─── */
    public Page<PostResponse> getFeed(String username, int page, int size) {
        User user = getUser(username);
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return postRepository.findFeedForUser(user.getId(), pageable)
            .map(p -> toResponse(p, username));
    }

    /* ─── All posts (explore) ─── */
    public Page<PostResponse> getAll(String viewerUsername, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return postRepository.findAll(pageable)
            .map(p -> toResponse(p, viewerUsername));
    }

    /* ─── By user ─── */
    public Page<PostResponse> getByUser(String profileUsername, String viewerUsername, int page, int size) {
        User author = getUser(profileUsername);
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return postRepository.findByAuthorOrderByCreatedAtDesc(author, pageable)
            .map(p -> toResponse(p, viewerUsername));
    }

    /* ─── Get by ID ─── */
    public PostResponse getById(Long id, String viewerUsername) {
        return toResponse(getPost(id), viewerUsername);
    }

    /* ─── Search ─── */
    public Page<PostResponse> search(String query, String viewerUsername, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return postRepository.searchPosts(query, pageable)
            .map(p -> toResponse(p, viewerUsername));
    }

    /* ─── CREATE ─── */
    @Transactional
    public PostResponse create(PostRequest req, String username) {
        User author = getUser(username);
        Post post = Post.builder()
            .author(author)
            .imageUrl(req.getImageUrl())
            .caption(req.getCaption())
            .tags(req.getTags() != null ? req.getTags() : List.of())
            .build();
        return toResponse(postRepository.save(post), username);
    }

    /* ─── UPDATE ─── */
    @Transactional
    public PostResponse update(Long id, PostRequest req, String username) {
        Post post = getPost(id);
        if (!post.getAuthor().getUsername().equals(username))
            throw new AccessDeniedException("You don't own this post");

        post.setImageUrl(req.getImageUrl());
        post.setCaption(req.getCaption());
        post.setTags(req.getTags() != null ? req.getTags() : List.of());

        return toResponse(postRepository.save(post), username);
    }

    /* ─── DELETE ─── */
    @Transactional
    public void delete(Long id, String username) {
        Post post = getPost(id);
        if (!post.getAuthor().getUsername().equals(username))
            throw new AccessDeniedException("You don't own this post");
        postRepository.delete(post);
    }

    /* ─── Toggle WOW ─── */
    @Transactional
    public boolean toggleWow(Long postId, String username) {
        Post post = getPost(postId);
        User user = getUser(username);
        var existing = reactionRepository.findByPostAndUserAndType(post, user, "WOW");
        if (existing.isPresent()) {
            reactionRepository.delete(existing.get());
            return false;
        } else {
            reactionRepository.save(Reaction.builder().post(post).user(user).type("WOW").build());
            return true;
        }
    }

    /* ─── Add comment ─── */
    @Transactional
    public CommentResponse addComment(Long postId, String username, String text) {
        Post post = getPost(postId);
        User user = getUser(username);
        Comment comment = Comment.builder().post(post).author(user).text(text).build();
        Comment saved = commentRepository.save(comment);
        return mapComment(saved);
    }

    /* ─── Get comments ─── */
    public List<CommentResponse> getComments(Long postId, int page, int size) {
        Post post = getPost(postId);
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return commentRepository.findByPostOrderByCreatedAtDesc(post, pageable)
            .map(this::mapComment)
            .toList();
    }

    /* ─── Delete comment ─── */
    @Transactional
    public void deleteComment(Long postId, Long commentId, String username) {
        Comment comment = commentRepository.findById(commentId)
            .orElseThrow(() -> new RuntimeException("Comment not found"));
        if (!comment.getPost().getId().equals(postId))
            throw new RuntimeException("Comment doesn't belong to this post");
        if (!comment.getAuthor().getUsername().equals(username))
            throw new AccessDeniedException("You don't own this comment");
        commentRepository.delete(comment);
    }

    private CommentResponse mapComment(Comment c) {
        return CommentResponse.builder()
            .id(c.getId())
            .postId(c.getPost().getId())
            .userId(c.getAuthor().getId())
            .username(c.getAuthor().getUsername())
            .avatarUrl(c.getAuthor().getAvatarUrl())
            .text(c.getText())
            .createdAt(c.getCreatedAt())
            .build();
    }
}
