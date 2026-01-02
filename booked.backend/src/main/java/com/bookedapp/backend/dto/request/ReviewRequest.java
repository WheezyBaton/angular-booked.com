package com.bookedapp.backend.dto.request;

import lombok.Data;

@Data
public class ReviewRequest {
    private Long bookingId;
    private int rating;
    private String comment;
}