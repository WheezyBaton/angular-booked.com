package com.bookedapp.backend.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "rooms")
@Getter @Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Room {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Numer pokoju nie może być pusty")
    private String roomNumber;

    @Min(value = 1, message = "Pojemność musi wynosić co najmniej 1 osobę")
    private Integer capacity;

    @Positive(message = "Cena za noc musi być dodatnia")
    private BigDecimal pricePerNight;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "property_id")
    private Property property;

    @Version
    private Long version;
}