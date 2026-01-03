package com.bookedapp.backend.dto.request;

import lombok.Data;
import java.util.List;

@Data
public class ReviewRequest {
    private Long bookingId;
    private int rating;
    private String comment;
    private List<String> photoUrls;
}