package com.bookedapp.backend.model;

import org.junit.jupiter.api.Test;
import static org.assertj.core.api.Assertions.assertThat;

class UserTest {

    @Test
    void isAccountNonExpired_ShouldAlwaysReturnTrue() {
        User user = new User();
        assertThat(user.isAccountNonExpired()).isTrue();
    }

    @Test
    void isAccountNonLocked_ShouldReturnTrue_WhenUserIsNotBanned() {
        User user = User.builder()
                .isBanned(false)
                .build();

        assertThat(user.isAccountNonLocked()).isTrue();
    }

    @Test
    void isAccountNonLocked_ShouldReturnTrue_EvenWhenUserIsBanned() {
        User user = User.builder()
                .isBanned(true)
                .build();

        assertThat(user.isAccountNonLocked()).isTrue();
    }

    @Test
    void isCredentialsNonExpired_ShouldAlwaysReturnTrue() {
        User user = new User();
        assertThat(user.isCredentialsNonExpired()).isTrue();
    }

    @Test
    void isEnabled_ShouldAlwaysReturnTrue() {
        User user = new User();
        assertThat(user.isEnabled()).isTrue();
    }
}