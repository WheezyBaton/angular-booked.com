package com.bookedapp.backend.service;

import com.bookedapp.backend.dto.request.ReviewRequest;
import com.bookedapp.backend.dto.response.ReviewResponse;
import com.bookedapp.backend.model.Booking;
import com.bookedapp.backend.model.Property;
import com.bookedapp.backend.model.Review;
import com.bookedapp.backend.model.User;
import com.bookedapp.backend.repository.BookingRepository;
import com.bookedapp.backend.repository.PropertyRepository;
import com.bookedapp.backend.repository.ReviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final BookingRepository bookingRepository;
    private final PropertyRepository propertyRepository;

    @Transactional
    public ReviewResponse addReview(ReviewRequest request, Long userId) {
        Booking booking = bookingRepository.findById(request.getBookingId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Rezerwacja nie istnieje"));

        User user = booking.getUser();

        if (user.isBanned()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Twoje konto jest zablokowane. Nie możesz wystawiać opinii.");
        }

        if (!booking.getUser().getId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Nie możesz ocenić cudzej rezerwacji.");
        }

        if (booking.getCheckOutDate().isAfter(LocalDate.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Możesz dodać opinię dopiero po zakończeniu pobytu.");
        }

        if (reviewRepository.findByBookingId(booking.getId()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ta rezerwacja została już oceniona.");
        }

        Review review = Review.builder()
                .rating(request.getRating())
                .comment(request.getComment())
                .booking(booking)
                .property(booking.getRoom().getProperty())
                .photoUrls(request.getPhotoUrls())
                .createdAt(LocalDateTime.now())
                .build();

        reviewRepository.save(review);

        updatePropertyRating(booking.getRoom().getProperty());

        return ReviewResponse.builder()
                .id(review.getId())
                .bookingId(booking.getId())
                .authorEmail(booking.getUser().getEmail())
                .rating(review.getRating())
                .comment(review.getComment())
                .photoUrls(review.getPhotoUrls())
                .createdAt(review.getCreatedAt())
                .build();
    }

    private void updatePropertyRating(Property property) {
        Double average = reviewRepository.getAverageRating(property.getId());
        Integer count = reviewRepository.countReviews(property.getId());

        property.setAverageRating(Math.round(average * 10.0) / 10.0);
        property.setReviewCount(count);

        propertyRepository.save(property);
    }

    public List<ReviewResponse> getPropertyReviews(Long propertyId) {
        return reviewRepository.findAllByPropertyIdWithDetails(propertyId).stream()
                .map(r -> ReviewResponse.builder()
                        .id(r.getId())
                        .bookingId(r.getBooking().getId())
                        .authorEmail(r.getBooking().getUser().getEmail())
                        .rating(r.getRating())
                        .comment(r.getComment())
                        .photoUrls(r.getPhotoUrls())
                        .createdAt(r.getCreatedAt())
                        .build())
                .toList();
    }
}