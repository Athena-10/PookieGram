package com.pookiegram.dto;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data @Builder
public class UserResponse {
    private Long id;
    private String username;
    private String email;
    private String fullName;
    private String bio;
    private String avatarUrl;
    private long postCount;
    private long followerCount;
    private long followingCount;
    private boolean followedByMe;
    private LocalDateTime createdAt;
}
