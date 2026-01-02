package com.bookedapp.backend.dto.request;

import lombok.Data;

@Data
public class PropertyRequest {
    private String name;
    private String description;
    private String city;
    private String address;
    private Long ownerId;
}