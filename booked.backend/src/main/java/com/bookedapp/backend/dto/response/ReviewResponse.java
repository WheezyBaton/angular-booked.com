package com.bookedapp.backend.dto.response;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class ReviewResponse {
    private Long id;
    private String authorEmail;
    private int rating;
    private String comment;
    private LocalDateTime createdAt;
}