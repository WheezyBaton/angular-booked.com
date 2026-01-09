package com.bookedapp.backend.service;

import com.bookedapp.backend.dto.request.PropertyRequest;
import com.bookedapp.backend.dto.request.RoomRequest;
import com.bookedapp.backend.dto.response.PropertyResponse;
import com.bookedapp.backend.model.*;
import com.bookedapp.backend.repository.AmenityRepository;
import com.bookedapp.backend.repository.PropertyRepository;
import com.bookedapp.backend.repository.RoomRepository;
import com.bookedapp.backend.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PropertyServiceTest {

    @Mock
    private PropertyRepository propertyRepository;
    @Mock
    private AuditLogService auditLogService;
    @Mock
    private RoomRepository roomRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private AmenityRepository amenityRepository;

    @InjectMocks
    private PropertyService propertyService;

    @Test
    void createProperty_ShouldSaveProperty_WhenUserExistsAndNotBanned() {
        Long ownerId = 1L;
        User owner = new User();
        owner.setId(ownerId);
        owner.setBanned(false);

        Property property = new Property();
        property.setName("Hotel Test");
        property.setRooms(new ArrayList<>());

        List<String> amenityNames = List.of("WiFi", "Parking");
        List<Amenity> amenities = List.of(new Amenity(1L, "WiFi"), new Amenity(2L, "Parking"));

        when(userRepository.findById(ownerId)).thenReturn(Optional.of(owner));
        when(amenityRepository.findByNameIn(amenityNames)).thenReturn(amenities);
        when(propertyRepository.save(any(Property.class))).thenAnswer(invocation -> {
            Property p = invocation.getArgument(0);
            p.setId(10L);
            return p;
        });

        Property created = propertyService.createProperty(property, ownerId, amenityNames);

        assertThat(created.getId()).isEqualTo(10L);
        assertThat(created.getOwner()).isEqualTo(owner);
        assertThat(created.getVerificationStatus()).isEqualTo(VerificationStatus.PENDING);
        assertThat(created.getAmenities()).hasSize(2);

        verify(auditLogService).logAction(eq("CREATE_PROPERTY"), eq(ownerId), eq("Property"), eq(10L), anyString());
    }

    @Test
    void createProperty_ShouldThrowException_WhenUserBanned() {
        Long ownerId = 1L;
        User owner = new User();
        owner.setBanned(true);

        when(userRepository.findById(ownerId)).thenReturn(Optional.of(owner));

        assertThatThrownBy(() -> propertyService.createProperty(new Property(), ownerId, List.of()))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Twoje konto jest zawieszone");

        verify(propertyRepository, never()).save(any());
    }

    @Test
    void createProperty_ShouldThrowException_WhenUserNotFound() {
        Long ownerId = 99L;
        when(userRepository.findById(ownerId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> propertyService.createProperty(new Property(), ownerId, List.of()))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Nie znaleziono właściciela");
    }

    @Test
    void verifyProperty_ShouldUpdateStatusAndLog() {
        Long propertyId = 10L;
        Long adminId = 5L;
        Property property = new Property();
        property.setId(propertyId);
        property.setVerificationStatus(VerificationStatus.PENDING);

        when(propertyRepository.findById(propertyId)).thenReturn(Optional.of(property));

        propertyService.verifyProperty(propertyId, VerificationStatus.APPROVED, adminId);

        assertThat(property.getVerificationStatus()).isEqualTo(VerificationStatus.APPROVED);
        verify(propertyRepository).save(property);
        verify(auditLogService).logAction(eq("VERIFY_PROPERTY"), eq(adminId), eq("Property"), eq(propertyId), anyString());
    }

    @Test
    void getApprovedProperties_ShouldReturnList() {
        when(propertyRepository.findByVerificationStatus(VerificationStatus.APPROVED))
                .thenReturn(List.of(new Property(), new Property()));

        List<Property> result = propertyService.getApprovedProperties();

        assertThat(result).hasSize(2);
    }

    @Test
    void searchAvailableRooms_ShouldReturnMappedResponses() {
        String city = "Warsaw";
        LocalDate checkIn = LocalDate.now();
        LocalDate checkOut = checkIn.plusDays(2);
        List<String> amenities = List.of("WiFi");

        Property property = new Property();
        property.setId(50L);
        property.setName("Test Hotel");
        property.setCity("Warsaw");
        property.setAmenities(new HashSet<>());
        property.setOwner(new User());
        property.getOwner().setId(99L);

        Room room = new Room();
        room.setId(1L);
        room.setName("Standard Room");
        room.setQuantity(5);
        room.setCapacity(2);
        room.setPricePerNight(BigDecimal.valueOf(200));
        room.setProperty(property);

        when(roomRepository.findAvailableRooms(
                eq(city),
                eq(checkIn),
                eq(checkOut),
                eq(amenities),
                eq(1L),
                eq(1L),
                isNull()
        )).thenReturn(List.of(room));

        List<PropertyResponse> result = propertyService.searchAvailableRooms(city, checkIn, checkOut, amenities, null, null);

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getId()).isEqualTo(50L);
        assertThat(result.get(0).getName()).isEqualTo("Test Hotel");
        assertThat(result.get(0).getRooms()).hasSize(1);
        assertThat(result.get(0).getRooms().get(0).getName()).isEqualTo("Standard Room");
        assertThat(result.get(0).getRooms().get(0).getQuantity()).isEqualTo(5);
        assertThat(result.get(0).getRooms().get(0).getPricePerNight()).isEqualTo(BigDecimal.valueOf(200));
    }

    @Test
    void updateProperty_ShouldUpdateFields_WhenOwnerIsCaller() {
        Long propertyId = 10L;
        Long userId = 1L;

        User owner = new User();
        owner.setId(userId);
        owner.setBanned(false);

        Property property = new Property();
        property.setId(propertyId);
        property.setOwner(owner);
        property.setName("Old Name");

        PropertyRequest request = new PropertyRequest();
        request.setName("New Name");
        request.setCity("New City");

        when(propertyRepository.findById(propertyId)).thenReturn(Optional.of(property));
        when(propertyRepository.save(any(Property.class))).thenAnswer(i -> i.getArguments()[0]);

        Property updated = propertyService.updateProperty(propertyId, request, userId);

        assertThat(updated.getName()).isEqualTo("New Name");
        assertThat(updated.getCity()).isEqualTo("New City");
        verify(auditLogService).logAction(eq("UPDATE_PROPERTY"), eq(userId), any(), any(), any());
    }

    @Test
    void updateProperty_ShouldThrow_WhenUserIsNotOwner() {
        Long propertyId = 10L;
        Long ownerId = 1L;
        Long otherUserId = 2L;

        User owner = new User();
        owner.setId(ownerId);

        Property property = new Property();
        property.setId(propertyId);
        property.setOwner(owner);

        when(propertyRepository.findById(propertyId)).thenReturn(Optional.of(property));

        assertThatThrownBy(() -> propertyService.updateProperty(propertyId, new PropertyRequest(), otherUserId))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Nie masz uprawnień");
    }

    @Test
    void updateProperty_ShouldThrow_WhenOwnerIsBanned() {
        Long propertyId = 10L;
        Long ownerId = 1L;

        User owner = new User();
        owner.setId(ownerId);
        owner.setBanned(true);

        Property property = new Property();
        property.setId(propertyId);
        property.setOwner(owner);

        when(propertyRepository.findById(propertyId)).thenReturn(Optional.of(property));

        assertThatThrownBy(() -> propertyService.updateProperty(propertyId, new PropertyRequest(), ownerId))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Twoje konto jest zawieszone");
    }

    @Test
    void updateRoom_ShouldUpdateFields_WhenAllowed() {
        Long roomId = 50L;
        Long userId = 1L;

        User owner = new User();
        owner.setId(userId);
        owner.setBanned(false);

        Property property = new Property();
        property.setOwner(owner);

        Room room = new Room();
        room.setId(roomId);
        room.setProperty(property);
        room.setName("Old Name");
        room.setQuantity(2);

        RoomRequest request = new RoomRequest();
        request.setName("New Name");
        request.setQuantity(10);
        request.setPricePerNight(BigDecimal.valueOf(300));

        when(roomRepository.findById(roomId)).thenReturn(Optional.of(room));
        when(roomRepository.save(any(Room.class))).thenAnswer(i -> i.getArguments()[0]);

        Room updated = propertyService.updateRoom(roomId, request, userId);

        assertThat(updated.getName()).isEqualTo("New Name");
        assertThat(updated.getQuantity()).isEqualTo(10);
        assertThat(updated.getPricePerNight()).isEqualTo(BigDecimal.valueOf(300));

        verify(auditLogService).logAction(eq("UPDATE_ROOM"), eq(userId), any(), eq(roomId), anyString());
    }

    @Test
    void updateRoom_ShouldThrow_WhenRoomNotFound() {
        when(roomRepository.findById(any())).thenReturn(Optional.empty());

        assertThatThrownBy(() -> propertyService.updateRoom(1L, new RoomRequest(), 1L))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Pokój nie istnieje");
    }

    @Test
    void getAllAmenities_ShouldReturnAll() {
        when(amenityRepository.findAll()).thenReturn(List.of(new Amenity(), new Amenity()));
        assertThat(propertyService.getAllAmenities()).hasSize(2);
    }
}