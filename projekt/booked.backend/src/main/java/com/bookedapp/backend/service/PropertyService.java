package com.bookedapp.backend.service;

import com.bookedapp.backend.dto.request.PropertyRequest;
import com.bookedapp.backend.dto.request.RoomRequest;
import com.bookedapp.backend.dto.response.PropertyResponse;
import com.bookedapp.backend.dto.response.RoomResponse;
import com.bookedapp.backend.model.*;
import com.bookedapp.backend.repository.AmenityRepository;
import com.bookedapp.backend.repository.PropertyRepository;
import com.bookedapp.backend.repository.RoomRepository;
import com.bookedapp.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PropertyService {
    private final PropertyRepository propertyRepository;
    private final AuditLogService auditLogService;
    private final RoomRepository roomRepository;
    private final UserRepository userRepository;
    private final AmenityRepository amenityRepository;

    @Transactional
    public Property createProperty(Property property, Long ownerId, List<String> amenityNames) {
        User owner = userRepository.findById(ownerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Nie znaleziono właściciela o ID: " + ownerId));

        if (owner.isBanned()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Twoje konto jest zawieszone. Nie możesz dodawać nowych obiektów.");
        }

        property.setOwner(owner);

        if (amenityNames != null && !amenityNames.isEmpty()) {
            List<Amenity> amenities = amenityRepository.findByNameIn(amenityNames);
            property.setAmenities(new HashSet<>(amenities));
        }

        property.setDecisionStatus(DecisionStatus.PENDING);

        if (property.getRooms() != null) {
            property.getRooms().forEach(room -> room.setProperty(property));
        }

        Property saved = propertyRepository.save(property);
        auditLogService.logAction("CREATE_PROPERTY", ownerId, "Property", saved.getId(), "Dodano nowy obiekt");
        return saved;
    }

    @Transactional
    public void verifyProperty(Long propertyId, DecisionStatus status, Long adminId) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Obiekt nie istnieje"));

        property.setDecisionStatus(status);
        propertyRepository.save(property);

        auditLogService.logAction("VERIFY_PROPERTY", adminId, "Property", propertyId, "Zmiana statusu na: " + status);
    }

    public List<Property> getApprovedProperties() {
        return propertyRepository.findByDecisionStatus(DecisionStatus.APPROVED);
    }

    @Transactional(readOnly = true)
    public List<PropertyResponse> searchAvailableRooms(
            String city,
            LocalDate checkIn,
            LocalDate checkOut,
            List<String> amenities,
            Integer guests,
            Integer rooms,
            BigDecimal minPrice,
            BigDecimal maxPrice) {

        long size = (amenities == null) ? 0 : amenities.size();

        LocalDate searchCheckIn = checkIn;
        LocalDate searchCheckOut = checkOut;

        if (checkIn != null && checkOut == null) {
            searchCheckOut = checkIn.plusDays(1);
        }
        else if (checkOut != null && checkIn == null) {
            searchCheckIn = checkOut.minusDays(1);
        }
        else if (checkIn != null && checkOut != null) {
            if (!checkOut.isAfter(checkIn)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Data wyjazdu musi być późniejsza niż data przyjazdu.");
            }
        }

        long roomsNeeded = (rooms != null && rooms > 0) ? rooms : 1L;
        Long guestsNeeded = (guests != null && guests > 0) ? Long.valueOf(guests) : null;

        List<Room> resultRooms = roomRepository.findAvailableRooms(
                city, searchCheckIn, searchCheckOut, amenities, size,
                roomsNeeded, guestsNeeded, minPrice, maxPrice
        );

        return resultRooms.stream()
                .collect(Collectors.groupingBy(Room::getProperty))
                .entrySet().stream()
                .map(this::mapToPropertyResponse)
                .toList();
    }

    @Transactional
    public Property updateProperty(Long propertyId, PropertyRequest request, Long userId) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Obiekt nie istnieje"));

        if (property.getOwner().isBanned()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Twoje konto jest zawieszone. Nie możesz edytować obiektu.");
        }

        if (!property.getOwner().getId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Nie masz uprawnień do edycji tego obiektu!");
        }

        if (request.getName() != null) property.setName(request.getName());
        if (request.getDescription() != null) property.setDescription(request.getDescription());
        if (request.getCity() != null) property.setCity(request.getCity());
        if (request.getAddress() != null) property.setAddress(request.getAddress());

        if (request.getAmenities() != null) {
            List<Amenity> amenities = amenityRepository.findByNameIn(request.getAmenities());
            property.setAmenities(new HashSet<>(amenities));
        }

        if (request.getPhotoUrls() != null) {
            property.setPhotoUrls(request.getPhotoUrls());
        }

        Property updated = propertyRepository.save(property);
        auditLogService.logAction("UPDATE_PROPERTY", userId, "Property", propertyId, "Zaktualizowano dane obiektu");

        return updated;
    }

    @Transactional
    public Room updateRoom(Long roomId, RoomRequest request, Long userId) {
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Pokój nie istnieje"));

        if (room.getProperty().getOwner().isBanned()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Twoje konto jest zawieszone. Nie możesz edytować pokoi.");
        }

        if (!room.getProperty().getOwner().getId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Nie masz uprawnień do edycji tego pokoju!");
        }

        if (request.getName() != null) room.setName(request.getName());
        if (request.getQuantity() != null) room.setQuantity(request.getQuantity());
        if (request.getCapacity() != null) room.setCapacity(request.getCapacity());
        if (request.getPricePerNight() != null) room.setPricePerNight(request.getPricePerNight());

        Room updated = roomRepository.save(room);
        auditLogService.logAction("UPDATE_ROOM", userId, "Room", roomId, "Zaktualizowano typ pokoju: " + room.getName());

        return updated;
    }

    public List<Amenity> getAllAmenities() {
        return amenityRepository.findAll();
    }

    public List<RoomResponse> getAvailableRoomsForProperty(Long propertyId, LocalDate checkIn, LocalDate checkOut) {
        if (!propertyRepository.existsById(propertyId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Obiekt o ID " + propertyId + " nie istnieje");
        }

        List<Room> rooms = roomRepository.findAvailableRoomsByProperty(propertyId, checkIn, checkOut);

        return rooms.stream()
                .map(room -> RoomResponse.builder()
                        .id(room.getId())
                        .name(room.getName())
                        .quantity(room.getQuantity())
                        .capacity(room.getCapacity())
                        .pricePerNight(room.getPricePerNight())
                        .build())
                .toList();
    }

    public Property getPropertyById(Long id) {
        return propertyRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Obiekt o ID " + id + " nie istnieje"));
    }

    public List<Property> getPropertiesByOwner(Long ownerId) {
        return propertyRepository.findByOwnerId(ownerId);
    }

    public List<String> getAllCities() {
        return propertyRepository.findAllUniqueCities();
    }

    public List<Property> getPropertiesByStatus(DecisionStatus status) {
        return propertyRepository.findByDecisionStatus(status);
    }

    private PropertyResponse mapToPropertyResponse(Map.Entry<Property, List<Room>> entry) {
        Property property = entry.getKey();
        List<Room> availableRooms = entry.getValue();

        BigDecimal minP = availableRooms.stream()
                .map(Room::getPricePerNight)
                .min(BigDecimal::compareTo)
                .orElse(BigDecimal.ZERO);

        BigDecimal maxP = availableRooms.stream()
                .map(Room::getPricePerNight)
                .max(BigDecimal::compareTo)
                .orElse(BigDecimal.ZERO);

        List<RoomResponse> roomResponses = availableRooms.stream()
                .map(room -> RoomResponse.builder()
                        .id(room.getId())
                        .name(room.getName())
                        .quantity(room.getQuantity())
                        .capacity(room.getCapacity())
                        .pricePerNight(room.getPricePerNight())
                        .build())
                .toList();

        return PropertyResponse.builder()
                .id(property.getId())
                .name(property.getName())
                .description(property.getDescription())
                .city(property.getCity())
                .address(property.getAddress())
                .ownerId(property.getOwner() != null ? property.getOwner().getId() : null)
                .decisionStatus(property.getDecisionStatus())
                .amenities(property.getAmenities().stream()
                        .map(Amenity::getName)
                        .toList())
                .photoUrls(property.getPhotoUrls())
                .photoCount(property.getPhotoUrls() != null ? property.getPhotoUrls().size() : 0)
                .averageRating(property.getAverageRating() != null ? property.getAverageRating() : 0.0)
                .reviewCount(property.getReviewCount() != null ? property.getReviewCount() : 0)
                .rooms(roomResponses)
                .minPrice(minP)
                .maxPrice(maxP)
                .build();
    }
}