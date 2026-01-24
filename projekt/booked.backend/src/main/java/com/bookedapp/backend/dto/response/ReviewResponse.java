package com.bookedapp.backend.dto.response;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class ReviewResponse {
    private Long id;
    private Long bookingId;
    private String authorEmail;
    private int rating;
    private String comment;
    private LocalDateTime createdAt;
    private List<String> photoUrls;
}