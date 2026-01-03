package com.bookedapp.backend.dto.request;

import lombok.Data;
import java.util.List;

@Data
public class PropertyRequest {
    private String name;
    private String description;
    private String city;
    private String address;
    private Long ownerId;
    private List<String> amenityNames;
    private List<RoomRequest> rooms;
    private List<String> photoUrls;
}