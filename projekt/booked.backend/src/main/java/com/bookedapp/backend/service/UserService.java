package com.bookedapp.backend.service;

import com.bookedapp.backend.dto.request.ChangePasswordRequest;
import com.bookedapp.backend.dto.request.LoginRequest;
import com.bookedapp.backend.dto.request.RegisterRequest;
import com.bookedapp.backend.dto.request.UserUpdateRequest;
import com.bookedapp.backend.dto.response.AuthResponse;
import com.bookedapp.backend.dto.response.UserResponse;
import com.bookedapp.backend.model.Role;
import com.bookedapp.backend.model.User;
import com.bookedapp.backend.repository.UserRepository;
import com.bookedapp.backend.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuditLogService auditLogService;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email jest już zajęty.");
        }

        Role role = request.getRole();
        if (role == null || role == Role.ADMIN) {
            role = Role.CLIENT;
        }

        User user = User.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(role)
                .isBanned(false)
                .build();

        User savedUser = userRepository.save(user);
        auditLogService.logAction("REGISTER_USER", savedUser.getId(), "User", savedUser.getId(), "Zarejestrowano nowego użytkownika");

        String token = jwtService.generateToken(savedUser);
        return AuthResponse.builder().token(token).build();
    }

    public AuthResponse authenticate(LoginRequest request) {
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
            );
        } catch (BadCredentialsException e) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Nieprawidłowy email lub hasło");
        }

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Użytkownik nie znaleziony"));

        String token = jwtService.generateToken(user);

        return AuthResponse.builder()
                .token(token)
                .isBanned(user.isBanned())
                .build();
    }

    public UserResponse getUserProfile(Long userId) {
        User user = getUserById(userId);
        return mapToResponse(user);
    }

    @Transactional
    public UserResponse updateUser(Long userId, UserUpdateRequest request) {
        User user = getUserById(userId);

        if (request.getEmail() != null && !request.getEmail().isEmpty()) {
            if (!user.getEmail().equals(request.getEmail()) && userRepository.findByEmail(request.getEmail()).isPresent()) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Ten email jest już zajęty!");
            }
            user.setEmail(request.getEmail());
        }
        if (request.getFirstName() != null) user.setFirstName(request.getFirstName());
        if (request.getLastName() != null) user.setLastName(request.getLastName());

        User savedUser = userRepository.save(user);
        auditLogService.logAction("UPDATE_USER", userId, "User", userId, "Zaktualizowano dane profilowe");

        return mapToResponse(savedUser);
    }

    @Transactional
    public void changePassword(Long userId, ChangePasswordRequest request) {
        User user = getUserById(userId);

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Obecne hasło jest nieprawidłowe.");
        }

        if (!request.getNewPassword().equals(request.getConfirmationPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Nowe hasła nie są identyczne.");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        auditLogService.logAction("CHANGE_PASSWORD", userId, "User", userId, "Zmieniono hasło");
    }

    @Transactional
    public void setBanStatus(Long userId, boolean isBanned) {
        User user = getUserById(userId);

        if (user.getRole() == Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Nie można zbanować Administratora.");
        }

        user.setBanned(isBanned);
        userRepository.save(user);

        String action = isBanned ? "BAN_USER" : "UNBAN_USER";
        auditLogService.logAction(action, userId, "User", userId, "Zmieniono status blokady na: " + isBanned);
    }

    public List<UserResponse> getBannedUsers() {
        return userRepository.findByIsBannedTrue().stream()
                .map(this::mapToResponse)
                .toList();
    }

    private User getUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Użytkownik nie istnieje"));
    }

    private UserResponse mapToResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .role(user.getRole())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .banned(user.isBanned())
                .build();
    }
}