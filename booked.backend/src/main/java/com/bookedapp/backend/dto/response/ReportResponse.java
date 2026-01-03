package com.bookedapp.backend.dto.response;

import com.bookedapp.backend.model.ReportReason;
import com.bookedapp.backend.model.ReportStatus;
import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class ReportResponse {
    private Long id;
    private String reporterEmail;
    private String reportedUserEmail;
    private String bookingRoomNumber;
    private ReportReason reason;
    private String description;
    private ReportStatus status;
    private List<String> photoUrls;
    private LocalDateTime createdAt;
}