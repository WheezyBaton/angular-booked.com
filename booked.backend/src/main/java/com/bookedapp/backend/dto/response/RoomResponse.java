package com.bookedapp.backend.dto.response;

import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;

@Data
@Builder
public class RoomResponse {
    private Long id;
    private String roomNumber;
    private Integer capacity;
    private BigDecimal pricePerNight;
}