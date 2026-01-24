package com.bookedapp.backend.dto.response;

import com.bookedapp.backend.model.ReportReason;
import com.bookedapp.backend.model.DecisionStatus;
import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class ReportResponse {
    private Long id;
    private Long bookingId;
    private String reporterEmail;
    private String reportedUserEmail;
    private Long reportedUserId;
    private String roomName;
    private ReportReason reason;
    private String description;
    private DecisionStatus decisionStatus;
    private List<String> photoUrls;
    private LocalDateTime createdAt;
}