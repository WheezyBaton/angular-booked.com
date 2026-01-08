package com.bookedapp.backend.dto.response;

import com.bookedapp.backend.model.VerificationStatus;
import lombok.Builder;
import lombok.Data;
import java.util.List;

@Data
@Builder
public class PropertyResponse {
    private Long id;
    private String name;
    private String description;
    private String city;
    private String address;
    private Long ownerId;
    private VerificationStatus verificationStatus;
    private List<RoomResponse> rooms;
    private List<String> amenities;
    private List<String> photoUrls;
}