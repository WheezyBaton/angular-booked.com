package com.bookedapp.backend.controller;

import com.bookedapp.backend.dto.request.PropertyRequest;
import com.bookedapp.backend.dto.request.RoomRequest;
import com.bookedapp.backend.dto.response.PropertyResponse;
import com.bookedapp.backend.dto.response.RoomResponse;
import com.bookedapp.backend.model.Amenity;
import com.bookedapp.backend.model.Property;
import com.bookedapp.backend.model.Room;
import com.bookedapp.backend.model.User;
import com.bookedapp.backend.repository.UserRepository;
import com.bookedapp.backend.service.PropertyService;
import io.swagger.v3.oas.annotations.*;
import io.swagger.v3.oas.annotations.responses.*;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/properties")
@RequiredArgsConstructor
@Tag(name = "Zarządzanie Obiektami", description = "Przeglądanie, dodawanie i edycja obiektów noclegowych")
public class PropertyController {

    private final PropertyService propertyService;
    private final UserRepository userRepository;

    @Operation(
            summary = "Pobierz aktywne obiekty",
            description = "Zwraca listę wszystkich zweryfikowanych (APPROVED) obiektów. Endpoint publiczny."
    )
    @ApiResponse(responseCode = "200", description = "Pobrano listę obiektów")
    @GetMapping("/active")
    public ResponseEntity<List<PropertyResponse>> getApprovedProperties() {
        List<Property> properties = propertyService.getApprovedProperties();
        List<PropertyResponse> response = properties.stream()
                .map(this::mapToResponse)
                .toList();
        return ResponseEntity.ok(response);
    }

    @Operation(
            summary = "Pobierz listę udogodnień",
            description = "Zwraca listę nazw wszystkich dostępnych udogodnień (np. WiFi, Parking)."
    )
    @ApiResponse(responseCode = "200", description = "Pobrano listę")
    @GetMapping("/amenities")
    public ResponseEntity<List<String>> getAmenities() {
        return ResponseEntity.ok(propertyService.getAllAmenities().stream()
                .map(Amenity::getName).toList());
    }

    @Operation(
            summary = "Dodaj nowy obiekt",
            description = "Pozwala właścicielowi dodać nowy obiekt wraz z pokojami. Obiekt otrzymuje status PENDING.",
            security = @SecurityRequirement(name = "bearerAuth")
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Obiekt dodany pomyślnie"),
            @ApiResponse(responseCode = "400", description = "Błąd walidacji lub zbanowany użytkownik"),
            @ApiResponse(responseCode = "403", description = "Brak uprawnień")
    })
    @PostMapping
    public ResponseEntity<PropertyResponse> addProperty(
            @RequestBody PropertyRequest request,
            @Parameter(description = "ID właściciela obiektu", required = true) @RequestParam Long ownerId
    ) {
        Property property = new Property();
        property.setName(request.getName());
        property.setDescription(request.getDescription());
        property.setCity(request.getCity());
        property.setAddress(request.getAddress());

        if (request.getPhotoUrls() != null) {
            property.setPhotoUrls(request.getPhotoUrls());
        }

        if (request.getRooms() != null) {
            List<Room> rooms = request.getRooms().stream().map(rDto -> {
                Room room = new Room();
                room.setName(rDto.getName());
                room.setQuantity(rDto.getQuantity());
                room.setCapacity(rDto.getCapacity());
                room.setPricePerNight(rDto.getPricePerNight());
                room.setProperty(property);
                return room;
            }).collect(Collectors.toList());
            property.setRooms(rooms);
        }

        Property savedProperty = propertyService.createProperty(property, ownerId, request.getAmenityNames());

        return ResponseEntity.ok(mapToResponse(savedProperty));
    }

    @Operation(
            summary = "Wyszukaj pokoje",
            description = "Wyszukuje obiekty z uwzględnieniem miasta, dat, udogodnień oraz liczby gości i pokoi."
    )
    @ApiResponse(responseCode = "200", description = "Zwraca listę obiektów")
    @GetMapping("/search")
    public ResponseEntity<List<PropertyResponse>> searchRooms(
            @RequestParam(required = false) String city,
            @RequestParam(required = false) LocalDate checkIn,
            @RequestParam(required = false) LocalDate checkOut,
            @RequestParam(required = false) List<String> amenities,
            @Parameter(description = "Liczba gości") @RequestParam(required = false) Integer guests,
            @Parameter(description = "Liczba pokoi") @RequestParam(required = false) Integer rooms) {

        return ResponseEntity.ok(propertyService.searchAvailableRooms(city, checkIn, checkOut, amenities, guests, rooms));
    }

    @Operation(
            summary = "Zaktualizuj obiekt",
            description = "Edycja danych obiektu (nazwa, opis, udogodnienia). Wymaga bycia właścicielem.",
            security = @SecurityRequirement(name = "bearerAuth")
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Zaktualizowano pomyślnie"),
            @ApiResponse(responseCode = "403", description = "Próba edycji cudzego obiektu lub konto zbanowane"),
            @ApiResponse(responseCode = "404", description = "Nie znaleziono obiektu")
    })
    @PutMapping("/{id}")
    public ResponseEntity<PropertyResponse> updateProperty(
            @Parameter(description = "ID obiektu") @PathVariable Long id,
            @RequestBody PropertyRequest request,
            @Parameter(hidden = true) Authentication authentication) {

        String email = authentication.getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Property updated = propertyService.updateProperty(id, request, user.getId());
        return ResponseEntity.ok(mapToResponse(updated));
    }

    @Operation(
            summary = "Zaktualizuj pokój",
            description = "Edycja danych konkretnego typu pokoju (cena, nazwa, ilość).",
            security = @SecurityRequirement(name = "bearerAuth")
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Zaktualizowano pokój"),
            @ApiResponse(responseCode = "403", description = "Brak uprawnień"),
            @ApiResponse(responseCode = "404", description = "Nie znaleziono pokoju")
    })
    @PutMapping("/rooms/{roomId}")
    public ResponseEntity<RoomResponse> updateRoom(
            @Parameter(description = "ID pokoju") @PathVariable Long roomId,
            @RequestBody RoomRequest request,
            @Parameter(hidden = true) Authentication authentication) {

        String email = authentication.getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Room updated = propertyService.updateRoom(roomId, request, user.getId());

        return ResponseEntity.ok(RoomResponse.builder()
                .id(updated.getId())
                .name(updated.getName())
                .quantity(updated.getQuantity())
                .capacity(updated.getCapacity())
                .pricePerNight(updated.getPricePerNight())
                .build());
    }

    private PropertyResponse mapToResponse(Property property) {
        List<RoomResponse> roomResponses = new ArrayList<>();
        if (property.getRooms() != null) {
            roomResponses = property.getRooms().stream()
                    .map(room -> RoomResponse.builder()
                            .id(room.getId())
                            .name(room.getName())
                            .quantity(room.getQuantity())
                            .capacity(room.getCapacity())
                            .pricePerNight(room.getPricePerNight())
                            .build())
                    .toList();
        }

        return PropertyResponse.builder()
                .id(property.getId())
                .name(property.getName())
                .description(property.getDescription())
                .city(property.getCity())
                .address(property.getAddress())
                .ownerId(property.getOwner() != null ? property.getOwner().getId() : null)
                .verificationStatus(property.getVerificationStatus())
                .amenities(property.getAmenities().stream().map(Amenity::getName).toList())
                .photoUrls(property.getPhotoUrls())
                .rooms(roomResponses)
                .build();
    }

    @Operation(
            summary = "Pobierz dostępne pokoje w obiekcie",
            description = "Zwraca listę wolnych pokoi dla konkretnego obiektu w podanym zakresie dat."
    )
    @ApiResponse(responseCode = "200", description = "Zwraca listę dostępnych pokoi")
    @GetMapping("/{id}/available-rooms")
    public ResponseEntity<List<RoomResponse>> getAvailableRoomsForProperty(
            @Parameter(description = "ID obiektu", required = true) @PathVariable Long id,
            @Parameter(description = "Data zameldowania", required = true) @RequestParam LocalDate checkIn,
            @Parameter(description = "Data wymeldowania", required = true) @RequestParam LocalDate checkOut
    ) {
        return ResponseEntity.ok(propertyService.getAvailableRoomsForProperty(id, checkIn, checkOut));
    }

    @Operation(
            summary = "Pobierz szczegóły obiektu",
            description = "Zwraca pełne informacje o obiekcie na podstawie jego ID. Endpoint publiczny."
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Znaleziono obiekt"),
            @ApiResponse(responseCode = "404", description = "Obiekt nie istnieje")
    })
    @GetMapping("/{id}")
    public ResponseEntity<PropertyResponse> getPropertyById(
            @Parameter(description = "ID obiektu", required = true) @PathVariable Long id
    ) {
        Property property = propertyService.getPropertyById(id);
        return ResponseEntity.ok(mapToResponse(property));
    }

    @Operation(
            summary = "Pobierz obiekty właściciela",
            description = "Zwraca listę wszystkich obiektów (zarówno zatwierdzonych, jak i oczekujących) należących do wskazanego właściciela."
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Pobrano listę obiektów")
    })
    @GetMapping("/owner/{ownerId}")
    public ResponseEntity<List<PropertyResponse>> getPropertiesByOwner(
            @Parameter(description = "ID właściciela", required = true)
            @PathVariable Long ownerId
    ) {
        List<Property> properties = propertyService.getPropertiesByOwner(ownerId);

        List<PropertyResponse> response = properties.stream()
                .map(this::mapToResponse)
                .toList();

        return ResponseEntity.ok(response);
    }

    @Operation(
            summary = "Pobierz listę miast",
            description = "Zwraca listę wszystkich miast, w których znajdują się zatwierdzone obiekty."
    )
    @ApiResponse(responseCode = "200", description = "Pobrano listę miast")
    @GetMapping("/cities")
    public ResponseEntity<List<String>> getCities() {
        return ResponseEntity.ok(propertyService.getAllCities());
    }
}