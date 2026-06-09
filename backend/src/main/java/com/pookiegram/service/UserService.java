package com.pookiegram.service;

import com.pookiegram.dto.*;
import com.pookiegram.model.*;
import com.pookiegram.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository     userRepository;
    private final FollowRepository   followRepository;
    private final PostRepository     postRepository;

    private User getUser(String username) {
        return userRepository.findByUsername(username)
            .orElseThrow(() -> new RuntimeException("User not found: " + username));
    }

    private UserResponse toResponse(User u, String viewerUsername) {
        long followers  = followRepository.countByFollowing(u);
        long following  = followRepository.countByFollower(u);
        long posts      = postRepository.countByAuthor(u);
        boolean followed = false;

        if (viewerUsername != null && !viewerUsername.equals(u.getUsername())) {
            User viewer = getUser(viewerUsername);
            followed = followRepository.existsByFollowerAndFollowing(viewer, u);
        }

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
            .followedByMe(followed)
            .createdAt(u.getCreatedAt())
            .build();
    }

    public UserResponse getProfile(String username, String viewerUsername) {
        return toResponse(getUser(username), viewerUsername);
    }

    public List<UserResponse> searchUsers(String query, String viewerUsername, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return userRepository.searchUsers(query, pageable)
            .map(u -> toResponse(u, viewerUsername))
            .toList();
    }

    public List<UserResponse> getSuggested(String viewerUsername) {
        User viewer = getUser(viewerUsername);
        Pageable pageable = PageRequest.of(0, 8);
        return userRepository.findSuggestedUsers(viewer.getId(), pageable)
            .stream()
            .map(u -> toResponse(u, viewerUsername))
            .toList();
    }

    @Transactional
    public UserResponse updateProfile(String username, UpdateProfileRequest req) {
        User user = getUser(username);
        if (req.getFullName()  != null) user.setFullName(req.getFullName());
        if (req.getBio()       != null) user.setBio(req.getBio());
        if (req.getAvatarUrl() != null) user.setAvatarUrl(req.getAvatarUrl());
        return toResponse(userRepository.save(user), null);
    }

    @Transactional
    public void follow(String followerUsername, String targetUsername) {
        if (followerUsername.equals(targetUsername))
            throw new IllegalArgumentException("Cannot follow yourself");
        User follower = getUser(followerUsername);
        User target   = getUser(targetUsername);
        if (!followRepository.existsByFollowerAndFollowing(follower, target)) {
            followRepository.save(Follow.builder().follower(follower).following(target).build());
        }
    }

    @Transactional
    public void unfollow(String followerUsername, String targetUsername) {
        User follower = getUser(followerUsername);
        User target   = getUser(targetUsername);
        followRepository.findByFollowerAndFollowing(follower, target)
            .ifPresent(followRepository::delete);
    }

    public List<UserResponse> getFollowers(String username, String viewerUsername) {
        User user = getUser(username);
        return followRepository.findByFollowing(user).stream()
            .map(f -> toResponse(f.getFollower(), viewerUsername))
            .toList();
    }

    public List<UserResponse> getFollowing(String username, String viewerUsername) {
        User user = getUser(username);
        return followRepository.findByFollower(user).stream()
            .map(f -> toResponse(f.getFollowing(), viewerUsername))
            .toList();
    }
}
