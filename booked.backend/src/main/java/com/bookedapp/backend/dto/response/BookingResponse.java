package com.bookedapp.backend.dto.response;

import com.bookedapp.backend.model.Booking.BookingStatus;
import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Builder
public class BookingResponse {
    private Long id;
    private LocalDate checkInDate;
    private LocalDate checkOutDate;
    private BigDecimal totalPrice;
    private BookingStatus status;
    private String roomNumber;
    private PropertySummaryDto property;
}