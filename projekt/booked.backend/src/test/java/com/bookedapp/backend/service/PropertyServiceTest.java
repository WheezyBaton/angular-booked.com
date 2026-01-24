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
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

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
        assertThat(created.getDecisionStatus()).isEqualTo(DecisionStatus.PENDING);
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
        property.setDecisionStatus(DecisionStatus.PENDING);

        when(propertyRepository.findById(propertyId)).thenReturn(Optional.of(property));

        propertyService.verifyProperty(propertyId, DecisionStatus.APPROVED, adminId);

        assertThat(property.getDecisionStatus()).isEqualTo(DecisionStatus.APPROVED);
        verify(propertyRepository).save(property);
        verify(auditLogService).logAction(eq("VERIFY_PROPERTY"), eq(adminId), eq("Property"), eq(propertyId), anyString());
    }

    @Test
    void getApprovedProperties_ShouldReturnList() {
        when(propertyRepository.findByDecisionStatus(DecisionStatus.APPROVED))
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
        property.setPhotoUrls(List.of("photo1.jpg"));
        property.setAverageRating(4.5);
        property.setReviewCount(10);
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
                isNull(),
                isNull(),
                isNull()
        )).thenReturn(List.of(room));

        List<PropertyResponse> result = propertyService.searchAvailableRooms(
                city, checkIn, checkOut, amenities, null, null, null, null);

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getId()).isEqualTo(50L);
        assertThat(result.get(0).getName()).isEqualTo("Test Hotel");
        assertThat(result.get(0).getPhotoCount()).isEqualTo(1);
        assertThat(result.get(0).getAverageRating()).isEqualTo(4.5);
        assertThat(result.get(0).getReviewCount()).isEqualTo(10);
        assertThat(result.get(0).getRooms()).hasSize(1);
        assertThat(result.get(0).getRooms().get(0).getName()).isEqualTo("Standard Room");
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

    @Test
    void createProperty_ShouldSetPropertyReferenceForRooms_WhenRoomsProvided() {
        Long ownerId = 1L;
        User owner = new User();
        owner.setId(ownerId);
        owner.setBanned(false);

        Room room = new Room();
        room.setName("Room 1");

        Property property = new Property();
        property.setName("Test Hotel");
        property.setRooms(List.of(room));

        when(userRepository.findById(ownerId)).thenReturn(Optional.of(owner));
        when(propertyRepository.save(any(Property.class))).thenAnswer(i -> {
            Property p = i.getArgument(0);
            p.setId(10L);
            return p;
        });

        Property created = propertyService.createProperty(property, ownerId, null);

        assertThat(created.getRooms()).hasSize(1);
        assertThat(created.getRooms().get(0).getProperty()).isEqualTo(created);
    }

    @Test
    void searchAvailableRooms_ShouldCalculateCheckOut_WhenOnlyCheckInProvided() {
        LocalDate checkIn = LocalDate.now();

        propertyService.searchAvailableRooms("City", checkIn, null, null, null, null, null, null);

        verify(roomRepository).findAvailableRooms(
                eq("City"),
                eq(checkIn),
                eq(checkIn.plusDays(1)),
                any(), anyLong(), anyLong(), any(), any(), any()
        );
    }

    @Test
    void searchAvailableRooms_ShouldCalculateCheckIn_WhenOnlyCheckOutProvided() {
        LocalDate checkOut = LocalDate.now().plusDays(5);

        propertyService.searchAvailableRooms("City", null, checkOut, null, null, null, null, null);

        verify(roomRepository).findAvailableRooms(
                eq("City"),
                eq(checkOut.minusDays(1)),
                eq(checkOut),
                any(), anyLong(), anyLong(), any(), any(), any()
        );
    }

    @Test
    void searchAvailableRooms_ShouldThrow_WhenDatesAreInvalid() {
        LocalDate checkIn = LocalDate.now().plusDays(5);
        LocalDate checkOut = LocalDate.now().plusDays(1);

        assertThatThrownBy(() ->
                propertyService.searchAvailableRooms("City", checkIn, checkOut, null, null, null, null, null)
        ).isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Data wyjazdu musi być późniejsza");
    }

    @Test
    void searchAvailableRooms_ShouldHandleNullFieldsInMapping() {
        Property property = new Property();
        property.setId(1L);

        Room room = Room.builder()
                .id(100L)
                .property(property)
                .pricePerNight(BigDecimal.TEN)
                .build();

        when(roomRepository.findAvailableRooms(any(), any(), any(), any(), anyLong(), anyLong(), any(), any(), any()))
                .thenReturn(List.of(room));

        List<PropertyResponse> result = propertyService.searchAvailableRooms(null, null, null, null, null, null, null, null);

        assertThat(result).hasSize(1);
        PropertyResponse resp = result.get(0);

        assertThat(resp.getOwnerId()).isNull();
        assertThat(resp.getPhotoCount()).isEqualTo(0);
        assertThat(resp.getAverageRating()).isEqualTo(0.0);
        assertThat(resp.getReviewCount()).isEqualTo(0);
    }

    @Test
    void updateProperty_ShouldUpdateAllOptionalFields_WhenProvided() {
        Long propertyId = 1L;
        Long userId = 10L;
        User owner = new User(); owner.setId(userId); owner.setBanned(false);

        Property property = new Property();
        property.setId(propertyId);
        property.setOwner(owner);
        property.setAmenities(new HashSet<>());

        PropertyRequest request = new PropertyRequest();
        request.setDescription("New Desc");
        request.setAddress("New Addr");
        request.setAmenities(List.of("WiFi"));
        request.setPhotoUrls(List.of("url1", "url2"));

        when(propertyRepository.findById(propertyId)).thenReturn(Optional.of(property));
        when(amenityRepository.findByNameIn(anyList())).thenReturn(List.of(new Amenity()));
        when(propertyRepository.save(any(Property.class))).thenAnswer(i -> i.getArgument(0));

        Property updated = propertyService.updateProperty(propertyId, request, userId);

        assertThat(updated.getDescription()).isEqualTo("New Desc");
        assertThat(updated.getAddress()).isEqualTo("New Addr");
        assertThat(updated.getAmenities()).hasSize(1);
        assertThat(updated.getPhotoUrls()).hasSize(2);
    }

    @Test
    void updateRoom_ShouldThrow_WhenOwnerIsBanned() {
        Long roomId = 10L;
        Long userId = 1L;
        User owner = new User(); owner.setId(userId); owner.setBanned(true);

        Property p = new Property(); p.setOwner(owner);
        Room r = new Room(); r.setId(roomId); r.setProperty(p);

        when(roomRepository.findById(roomId)).thenReturn(Optional.of(r));

        assertThatThrownBy(() -> propertyService.updateRoom(roomId, new RoomRequest(), userId))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Twoje konto jest zawieszone");
    }

    @Test
    void updateRoom_ShouldThrow_WhenUserIsNotOwner() {
        Long roomId = 10L;
        Long ownerId = 1L;
        Long hackerId = 99L;

        User owner = new User(); owner.setId(ownerId); owner.setBanned(false);
        Property p = new Property(); p.setOwner(owner);
        Room r = new Room(); r.setId(roomId); r.setProperty(p);

        when(roomRepository.findById(roomId)).thenReturn(Optional.of(r));

        assertThatThrownBy(() -> propertyService.updateRoom(roomId, new RoomRequest(), hackerId))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Nie masz uprawnień");
    }

    @Test
    void updateRoom_ShouldUpdateFields_WhenRequestHasData() {
        Long roomId = 10L;
        Long userId = 1L;
        User owner = new User(); owner.setId(userId); owner.setBanned(false);
        Property p = new Property(); p.setOwner(owner);
        Room r = new Room(); r.setId(roomId); r.setProperty(p);

        RoomRequest req = new RoomRequest();
        req.setCapacity(5);

        when(roomRepository.findById(roomId)).thenReturn(Optional.of(r));
        when(roomRepository.save(any(Room.class))).thenAnswer(i -> i.getArgument(0));

        Room updated = propertyService.updateRoom(roomId, req, userId);

        assertThat(updated.getCapacity()).isEqualTo(5);
    }

    @Test
    void getAvailableRoomsForProperty_ShouldReturnMappedList_WhenPropertyExists() {
        Long propId = 1L;
        when(propertyRepository.existsById(propId)).thenReturn(true);

        Room room = Room.builder()
                .id(10L)
                .name("Room")
                .quantity(1)
                .capacity(2)
                .pricePerNight(BigDecimal.TEN)
                .build();

        when(roomRepository.findAvailableRoomsByProperty(eq(propId), any(), any()))
                .thenReturn(List.of(room));

        List<RoomResponse> result = propertyService.getAvailableRoomsForProperty(propId, LocalDate.now(), LocalDate.now().plusDays(1));

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getId()).isEqualTo(10L);
    }

    @Test
    void getAvailableRoomsForProperty_ShouldThrow_WhenPropertyNotFound() {
        when(propertyRepository.existsById(1L)).thenReturn(false);

        assertThatThrownBy(() -> propertyService.getAvailableRoomsForProperty(1L, null, null))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("nie istnieje");
    }

    @Test
    void getPropertyById_ShouldReturnProperty() {
        Property p = new Property(); p.setId(1L);
        when(propertyRepository.findById(1L)).thenReturn(Optional.of(p));

        assertThat(propertyService.getPropertyById(1L)).isEqualTo(p);
    }

    @Test
    void getPropertyById_ShouldThrow_WhenNotFound() {
        when(propertyRepository.findById(1L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> propertyService.getPropertyById(1L))
                .isInstanceOf(ResponseStatusException.class);
    }

    @Test
    void getPropertiesByOwner_ShouldReturnList() {
        when(propertyRepository.findByOwnerId(1L)).thenReturn(List.of(new Property()));
        assertThat(propertyService.getPropertiesByOwner(1L)).hasSize(1);
    }

    @Test
    void getAllCities_ShouldReturnList() {
        when(propertyRepository.findAllUniqueCities()).thenReturn(List.of("Warsaw", "Berlin"));
        assertThat(propertyService.getAllCities()).hasSize(2);
    }

    @Test
    void getPropertiesByStatus_ShouldReturnList() {
        when(propertyRepository.findByDecisionStatus(DecisionStatus.PENDING)).thenReturn(List.of(new Property()));
        assertThat(propertyService.getPropertiesByStatus(DecisionStatus.PENDING)).hasSize(1);
    }
}