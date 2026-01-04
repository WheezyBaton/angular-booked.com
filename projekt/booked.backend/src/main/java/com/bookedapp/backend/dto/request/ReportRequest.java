package com.bookedapp.backend.dto.request;

import com.bookedapp.backend.model.ReportReason;
import lombok.Data;
import java.util.List;

@Data
public class ReportRequest {
    private Long bookingId;
    private ReportReason reason;
    private String description;
    private List<String> photoUrls;
}