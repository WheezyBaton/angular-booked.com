package com.bookedapp.backend.dto.response;

import com.bookedapp.backend.model.VerificationStatus;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class PropertyResponse {
    private Long id;
    private String name;
    private String city;
    private String address;
    private VerificationStatus verificationStatus;
}