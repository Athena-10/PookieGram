package com.pookiegram.dto;

import jakarta.validation.constraints.Size;
import lombok.Data;
import java.util.List;

@Data
public class PostRequest {

    private String imageUrl;

    @Size(max = 2200)
    private String caption;

    private List<String> tags;
}
