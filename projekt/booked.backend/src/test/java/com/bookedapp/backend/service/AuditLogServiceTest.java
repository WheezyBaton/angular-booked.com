package com.bookedapp.backend.service;

import com.bookedapp.backend.model.AuditLog;
import com.bookedapp.backend.repository.AuditLogRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
class AuditLogServiceTest {

    @Mock
    private AuditLogRepository auditLogRepository;

    @InjectMocks
    private AuditLogService auditLogService;

    @Test
    void logAction_ShouldSaveLog() {
        auditLogService.logAction("ACTION", 1L, "Entity", 100L, "Details");

        verify(auditLogRepository).save(any(AuditLog.class));
    }
}