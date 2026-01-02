package com.bookedapp.backend.service;

import com.bookedapp.backend.dto.request.ChangePasswordRequest;
import com.bookedapp.backend.dto.request.UserUpdateRequest;
import com.bookedapp.backend.dto.response.UserResponse;
import com.bookedapp.backend.model.User;
import com.bookedapp.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuditLogService auditLogService;

    public UserResponse getUserProfile(Long userId) {
        User user = getUserById(userId);
        return mapToResponse(user);
    }

    public UserResponse updateUser(Long userId, UserUpdateRequest request) {
        User user = getUserById(userId);

        if (request.getEmail() != null && !request.getEmail().isEmpty()) {
            if (!user.getEmail().equals(request.getEmail()) && userRepository.findByEmail(request.getEmail()).isPresent()) {
                throw new RuntimeException("Ten email jest już zajęty!");
            }
            user.setEmail(request.getEmail());
        }

        User savedUser = userRepository.save(user);
        auditLogService.logAction("UPDATE_USER", userId, "User", userId, "Zaktualizowano dane profilowe");

        return mapToResponse(savedUser);
    }

    public void changePassword(Long userId, ChangePasswordRequest request) {
        User user = getUserById(userId);

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new RuntimeException("Obecne hasło jest nieprawidłowe.");
        }

        if (!request.getNewPassword().equals(request.getConfirmationPassword())) {
            throw new RuntimeException("Nowe hasła nie są identyczne.");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        auditLogService.logAction("CHANGE_PASSWORD", userId, "User", userId, "Zmieniono hasło");
    }

    private User getUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Użytkownik nie istnieje"));
    }

    private UserResponse mapToResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .role(user.getRole())
                .build();
    }

    public void setBanStatus(Long userId, boolean isBanned) {
        User user = getUserById(userId);

        if (user.getRole() == com.bookedapp.backend.model.Role.ADMIN) {
            throw new RuntimeException("Nie można zbanować Administratora.");
        }

        user.setBanned(isBanned);
        userRepository.save(user);

        String action = isBanned ? "BAN_USER" : "UNBAN_USER";
        auditLogService.logAction(action, userId, "User", userId, "Zmieniono status blokady na: " + isBanned);
    }
}