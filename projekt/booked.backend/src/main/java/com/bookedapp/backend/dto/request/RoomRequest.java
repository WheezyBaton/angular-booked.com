package com.bookedapp.backend.dto.request;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class RoomRequest {
    private String name;
    private Integer quantity;
    private Integer capacity;
    private BigDecimal pricePerNight;
}