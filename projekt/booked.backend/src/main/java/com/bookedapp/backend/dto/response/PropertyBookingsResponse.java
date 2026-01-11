package com.bookedapp.backend.dto.response;

import lombok.Builder;
import lombok.Data;
import java.util.List;

@Data
@Builder
public class PropertyBookingsResponse {
    private Long propertyId;
    private String propertyName;
    private String city;
    private String address;
    private List<BookingResponse> bookings;
}