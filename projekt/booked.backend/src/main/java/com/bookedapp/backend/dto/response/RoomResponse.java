package com.bookedapp.backend.dto.response;

import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;

@Data
@Builder
public class RoomResponse {
    private Long id;
    private String name;
    private Integer quantity;
    private Integer capacity;
    private BigDecimal pricePerNight;
}