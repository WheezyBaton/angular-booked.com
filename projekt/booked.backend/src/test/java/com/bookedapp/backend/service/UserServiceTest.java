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
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private PasswordEncoder passwordEncoder;
    @Mock
    private AuditLogService auditLogService;
    @Mock
    private JwtService jwtService;
    @Mock
    private AuthenticationManager authenticationManager;

    @InjectMocks
    private UserService userService;

    @Test
    void register_ShouldSaveUserAndReturnToken_WhenEmailIsUnique() {
        RegisterRequest request = RegisterRequest.builder()
                .firstName("John")
                .lastName("Doe")
                .email("john@test.com")
                .password("password")
                .role(Role.CLIENT)
                .build();

        User user = User.builder().id(1L).email("john@test.com").role(Role.CLIENT).build();

        when(userRepository.findByEmail(request.getEmail())).thenReturn(Optional.empty());
        when(passwordEncoder.encode(request.getPassword())).thenReturn("encodedPass");
        when(userRepository.save(any(User.class))).thenReturn(user);
        when(jwtService.generateToken(any(User.class))).thenReturn("jwt-token");

        AuthResponse response = userService.register(request);

        assertThat(response.getToken()).isEqualTo("jwt-token");
        verify(userRepository).save(any(User.class));
        verify(auditLogService).logAction(eq("REGISTER_USER"), eq(1L), any(), any(), any());
    }

    @Test
    void register_ShouldThrowException_WhenEmailIsTaken() {
        RegisterRequest request = RegisterRequest.builder().email("taken@test.com").build();
        when(userRepository.findByEmail("taken@test.com")).thenReturn(Optional.of(new User()));

        assertThatThrownBy(() -> userService.register(request))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Email jest już zajęty");

        verify(userRepository, never()).save(any());
    }

    @Test
    void authenticate_ShouldReturnToken_WhenCredentialsAreCorrect() {
        LoginRequest request = LoginRequest.builder().email("john@test.com").password("pass").build();
        User user = User.builder().id(1L).email("john@test.com").isBanned(false).build();

        when(userRepository.findByEmail(request.getEmail())).thenReturn(Optional.of(user));
        when(jwtService.generateToken(user)).thenReturn("jwt-token");

        AuthResponse response = userService.authenticate(request);

        assertThat(response.getToken()).isEqualTo("jwt-token");
        verify(authenticationManager).authenticate(any(UsernamePasswordAuthenticationToken.class));
    }

    @Test
    void authenticate_ShouldThrowException_WhenUserNotFound() {
        LoginRequest request = LoginRequest.builder().email("unknown@test.com").password("pass").build();
        when(userRepository.findByEmail(request.getEmail())).thenReturn(Optional.empty());

        assertThatThrownBy(() -> userService.authenticate(request))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Użytkownik nie znaleziony");
    }

    @Test
    void authenticate_ShouldReturnResponseWithBannedFlag_WhenUserIsBanned() {
        LoginRequest request = LoginRequest.builder()
                .email("banned@test.com")
                .password("pass")
                .build();

        User bannedUser = User.builder()
                .email("banned@test.com")
                .password("encodedPass")
                .isBanned(true)
                .build();

        when(userRepository.findByEmail(request.getEmail())).thenReturn(Optional.of(bannedUser));
        when(jwtService.generateToken(bannedUser)).thenReturn("fake-jwt-token");

        AuthResponse response = userService.authenticate(request);

        assertThat(response.getToken()).isEqualTo("fake-jwt-token");
        assertThat(response.isBanned()).isTrue();
    }

    @Test
    void getUserProfile_ShouldReturnResponse_WhenUserExists() {
        User user = User.builder().id(1L).email("test@test.com").role(Role.CLIENT).build();
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));

        UserResponse response = userService.getUserProfile(1L);

        assertThat(response.getEmail()).isEqualTo("test@test.com");
        assertThat(response.getRole()).isEqualTo(Role.CLIENT);
    }

    @Test
    void updateUser_ShouldUpdateFields_WhenEmailNotTaken() {
        User user = User.builder().id(1L).email("old@test.com").firstName("Old").build();
        UserUpdateRequest request = UserUpdateRequest.builder()
                .firstName("New")
                .email("new@test.com")
                .build();

        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(userRepository.findByEmail("new@test.com")).thenReturn(Optional.empty());
        when(userRepository.save(any(User.class))).thenAnswer(i -> i.getArguments()[0]);

        UserResponse response = userService.updateUser(1L, request);

        assertThat(response.getFirstName()).isEqualTo("New");
        assertThat(response.getEmail()).isEqualTo("new@test.com");
        verify(auditLogService).logAction(eq("UPDATE_USER"), eq(1L), any(), any(), any());
    }

    @Test
    void updateUser_ShouldThrow_WhenEmailIsTakenByOtherUser() {
        User currentUser = User.builder().id(1L).email("my@test.com").build();
        User otherUser = User.builder().id(2L).email("taken@test.com").build();

        UserUpdateRequest request = UserUpdateRequest.builder().email("taken@test.com").build();

        when(userRepository.findById(1L)).thenReturn(Optional.of(currentUser));
        when(userRepository.findByEmail("taken@test.com")).thenReturn(Optional.of(otherUser));

        assertThatThrownBy(() -> userService.updateUser(1L, request))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Ten email jest już zajęty");
    }

    @Test
    void changePassword_ShouldSuccess_WhenOldPasswordCorrect() {
        User user = User.builder().id(1L).password("encodedOld").build();
        ChangePasswordRequest request = ChangePasswordRequest.builder()
                .currentPassword("old")
                .newPassword("new")
                .confirmationPassword("new")
                .build();

        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("old", "encodedOld")).thenReturn(true);
        when(passwordEncoder.encode("new")).thenReturn("encodedNew");

        userService.changePassword(1L, request);

        verify(userRepository).save(argThat(u -> u.getPassword().equals("encodedNew")));
        verify(auditLogService).logAction(eq("CHANGE_PASSWORD"), any(), any(), any(), any());
    }

    @Test
    void changePassword_ShouldThrow_WhenOldPasswordWrong() {
        User user = User.builder().id(1L).password("encodedOld").build();
        ChangePasswordRequest request = ChangePasswordRequest.builder()
                .currentPassword("wrong")
                .newPassword("new")
                .confirmationPassword("new")
                .build();

        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("wrong", "encodedOld")).thenReturn(false);

        assertThatThrownBy(() -> userService.changePassword(1L, request))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Obecne hasło jest nieprawidłowe");
    }

    @Test
    void changePassword_ShouldThrow_WhenPasswordsDoNotMatch() {
        User user = User.builder().id(1L).password("encodedOld").build();
        ChangePasswordRequest request = ChangePasswordRequest.builder()
                .currentPassword("old")
                .newPassword("new1")
                .confirmationPassword("new2")
                .build();

        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("old", "encodedOld")).thenReturn(true);

        assertThatThrownBy(() -> userService.changePassword(1L, request))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Nowe hasła nie są identyczne");
    }

    @Test
    void setBanStatus_ShouldUpdateStatus() {
        User user = User.builder().id(1L).role(Role.CLIENT).isBanned(false).build();
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));

        userService.setBanStatus(1L, true);

        assertThat(user.isBanned()).isTrue();
        verify(userRepository).save(user);
        verify(auditLogService).logAction(eq("BAN_USER"), any(), any(), any(), any());
    }

    @Test
    void setBanStatus_ShouldThrow_WhenTryingToBanAdmin() {
        User admin = User.builder().id(1L).role(Role.ADMIN).isBanned(false).build();
        when(userRepository.findById(1L)).thenReturn(Optional.of(admin));

        assertThatThrownBy(() -> userService.setBanStatus(1L, true))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Nie można zbanować Administratora");

        verify(userRepository, never()).save(any());
    }
}