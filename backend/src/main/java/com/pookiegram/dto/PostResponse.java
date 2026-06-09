package com.pookiegram.dto;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data @Builder
public class PostResponse {
    private Long id;
    private Long userId;
    private String username;
    private String fullName;
    private String authorAvatarUrl;
    private String imageUrl;
    private String caption;
    private List<String> tags;
    private long wowCount;
    private boolean wowedByMe;
    private long commentCount;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
