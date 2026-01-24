package com.bookedapp.backend.dto.response;

import com.bookedapp.backend.model.DecisionStatus;
import lombok.Builder;
import lombok.Data;
import java.util.List;
import java.math.BigDecimal;

@Data
@Builder
public class PropertyResponse {
    private Long id;
    private String name;
    private String description;
    private String city;
    private String address;
    private Long ownerId;
    private DecisionStatus decisionStatus;
    private List<RoomResponse> rooms;
    private List<String> amenities;
    private List<String> photoUrls;
    private BigDecimal minPrice;
    private BigDecimal maxPrice;
    private Double averageRating;
    private Integer reviewCount;
    private Integer photoCount;
}