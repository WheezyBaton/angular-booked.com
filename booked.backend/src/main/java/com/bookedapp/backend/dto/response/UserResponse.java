package com.bookedapp.backend.dto.response;

import com.bookedapp.backend.model.Role;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class UserResponse {
    private Long id;
    private String email;
    private Role role;
}