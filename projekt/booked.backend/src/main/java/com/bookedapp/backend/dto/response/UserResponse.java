package com.bookedapp.backend.dto.response;

import com.bookedapp.backend.model.Role;
import lombok.*;

@Data
@Builder
public class UserResponse {
    private Long id;
    private String email;
    private String firstName;
    private String lastName;
    private Role role;
    private boolean banned;
}