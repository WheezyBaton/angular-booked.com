package com.bookedapp.backend.dto.response;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class PropertySummaryDto {
    private Long id;
    private String name;
}