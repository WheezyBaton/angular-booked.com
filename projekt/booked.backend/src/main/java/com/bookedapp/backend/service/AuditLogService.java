package com.bookedapp.backend.service;

import com.bookedapp.backend.model.AuditLog;
import com.bookedapp.backend.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;

    public void logAction(String action, Long userId, String entity, Long entityId, String details) {
        AuditLog log = AuditLog.builder()
                .action(action)
                .performedById(userId)
                .entityName(entity)
                .entityId(entityId)
                .timestamp(LocalDateTime.now())
                .details(details)
                .build();

        auditLogRepository.save(log);
    }
}