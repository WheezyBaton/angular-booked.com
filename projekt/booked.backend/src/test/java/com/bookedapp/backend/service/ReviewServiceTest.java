package com.bookedapp.backend.service;

import com.bookedapp.backend.dto.request.ReviewRequest;
import com.bookedapp.backend.dto.response.ReviewResponse;
import com.bookedapp.backend.model.*;
import com.bookedapp.backend.repository.BookingRepository;
import com.bookedapp.backend.repository.PropertyRepository;
import com.bookedapp.backend.repository.ReviewRepository;
import com.bookedapp.backend.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ReviewServiceTest {

    @Mock
    private ReviewRepository reviewRepository;
    @Mock
    private BookingRepository bookingRepository;
    @Mock
    private PropertyRepository propertyRepository;
    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private ReviewService reviewService;

    @Test
    void addReview_ShouldSaveReviewAndUpdatePropertyRating_WhenValid() {
        Long userId = 1L;
        Long bookingId = 100L;
        Long propertyId = 50L;

        User user = User.builder().id(userId).email("user@test.com").isBanned(false).build();

        Property property = Property.builder().id(propertyId).build();
        Room room = Room.builder().property(property).build();

        Booking booking = Booking.builder()
                .id(bookingId)
                .user(user)
                .room(room)
                .checkOutDate(LocalDate.now().minusDays(1))
                .build();

        ReviewRequest request = new ReviewRequest();
        request.setBookingId(bookingId);
        request.setRating(5);
        request.setComment("Great!");
        request.setPhotoUrls(List.of("url1"));

        when(bookingRepository.findById(bookingId)).thenReturn(Optional.of(booking));
        when(reviewRepository.findByBookingId(bookingId)).thenReturn(Optional.empty());
        when(reviewRepository.save(any(Review.class))).thenAnswer(i -> {
            Review r = i.getArgument(0);
            r.setId(10L);
            r.setCreatedAt(LocalDateTime.now());
            return r;
        });

        Review newReview = Review.builder().rating(5).build();
        Review oldReview = Review.builder().rating(3).build();
        when(reviewRepository.findByPropertyId(propertyId)).thenReturn(List.of(newReview, oldReview));

        ReviewResponse response = reviewService.addReview(request, userId);

        assertThat(response.getId()).isEqualTo(10L);
        assertThat(response.getRating()).isEqualTo(5);
        assertThat(response.getComment()).isEqualTo("Great!");

        verify(propertyRepository).save(argThat(p ->
                p.getAverageRating() == 4.0 && p.getReviewCount() == 2
        ));
    }

    @Test
    void addReview_ShouldThrow_WhenBookingNotFound() {
        ReviewRequest request = new ReviewRequest();
        request.setBookingId(99L);
        when(bookingRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> reviewService.addReview(request, 1L))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Rezerwacja nie istnieje");
    }

    @Test
    void addReview_ShouldThrow_WhenUserIsBanned() {
        User user = User.builder().id(1L).isBanned(true).build();
        Booking booking = Booking.builder().id(100L).user(user).build();

        ReviewRequest request = new ReviewRequest();
        request.setBookingId(100L);

        when(bookingRepository.findById(100L)).thenReturn(Optional.of(booking));

        assertThatThrownBy(() -> reviewService.addReview(request, 1L))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Twoje konto jest zablokowane");
    }

    @Test
    void addReview_ShouldThrow_WhenUserIsNotOwnerOfBooking() {
        Long ownerId = 1L;
        Long otherUserId = 2L;

        User owner = User.builder().id(ownerId).isBanned(false).build();
        Booking booking = Booking.builder().id(100L).user(owner).build();

        ReviewRequest request = new ReviewRequest();
        request.setBookingId(100L);

        when(bookingRepository.findById(100L)).thenReturn(Optional.of(booking));

        assertThatThrownBy(() -> reviewService.addReview(request, otherUserId))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Nie możesz ocenić cudzej rezerwacji");
    }

    @Test
    void addReview_ShouldThrow_WhenStayIsNotFinished() {
        User user = User.builder().id(1L).isBanned(false).build();
        Booking booking = Booking.builder()
                .id(100L)
                .user(user)
                .checkOutDate(LocalDate.now().plusDays(1))
                .build();

        ReviewRequest request = new ReviewRequest();
        request.setBookingId(100L);

        when(bookingRepository.findById(100L)).thenReturn(Optional.of(booking));

        assertThatThrownBy(() -> reviewService.addReview(request, 1L))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("dopiero po zakończeniu pobytu");
    }

    @Test
    void addReview_ShouldThrow_WhenReviewAlreadyExists() {
        User user = User.builder().id(1L).isBanned(false).build();
        Booking booking = Booking.builder()
                .id(100L)
                .user(user)
                .checkOutDate(LocalDate.now().minusDays(1))
                .build();

        ReviewRequest request = new ReviewRequest();
        request.setBookingId(100L);

        when(bookingRepository.findById(100L)).thenReturn(Optional.of(booking));
        when(reviewRepository.findByBookingId(100L)).thenReturn(Optional.of(new Review()));

        assertThatThrownBy(() -> reviewService.addReview(request, 1L))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Ta rezerwacja została już oceniona");
    }

    @Test
    void getPropertyReviews_ShouldReturnList() {
        User user = User.builder().email("test@test.com").build();
        Booking booking = Booking.builder().user(user).build();

        Review review = Review.builder()
                .id(1L)
                .rating(5)
                .comment("Super")
                .booking(booking)
                .createdAt(LocalDateTime.now())
                .build();

        when(reviewRepository.findByPropertyId(10L)).thenReturn(List.of(review));

        List<ReviewResponse> result = reviewService.getPropertyReviews(10L);

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getRating()).isEqualTo(5);
        assertThat(result.get(0).getAuthorEmail()).isEqualTo("test@test.com");
    }
}