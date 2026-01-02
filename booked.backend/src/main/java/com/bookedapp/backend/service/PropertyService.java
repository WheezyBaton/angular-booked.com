package com.bookedapp.backend.service;

import com.bookedapp.backend.model.Property;
import com.bookedapp.backend.model.VerificationStatus;
import com.bookedapp.backend.repository.PropertyRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PropertyService {

    private final PropertyRepository propertyRepository;
    private final AuditLogService auditLogService;

    public Property createProperty(Property property, Long ownerId) {
        property.setVerificationStatus(VerificationStatus.PENDING);
        Property saved = propertyRepository.save(property);
        auditLogService.logAction("CREATE_PROPERTY", ownerId, "Property", saved.getId(), "Dodano nowy obiekt");
        return saved;
    }

    public void verifyProperty(Long propertyId, VerificationStatus status, Long adminId) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new RuntimeException("Obiekt nie istnieje"));

        property.setVerificationStatus(status);
        propertyRepository.save(property);

        auditLogService.logAction("VERIFY_PROPERTY", adminId, "Property", propertyId, "Zmiana statusu na: " + status);
    }

    public List<Property> getApprovedProperties() {
        return propertyRepository.findByVerificationStatus(VerificationStatus.APPROVED);
    }
}