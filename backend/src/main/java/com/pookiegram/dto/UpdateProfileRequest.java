package com.pookiegram.dto;

import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UpdateProfileRequest {
    @Size(max = 80)
    private String fullName;

    @Size(max = 200)
    private String bio;

    private String avatarUrl;
}
