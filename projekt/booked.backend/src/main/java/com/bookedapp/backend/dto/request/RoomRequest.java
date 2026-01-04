package com.bookedapp.backend.dto.request;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class RoomRequest {
    private String roomNumber;
    private Integer capacity;
    private BigDecimal pricePerNight;
}