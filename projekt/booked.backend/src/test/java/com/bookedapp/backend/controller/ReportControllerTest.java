package com.bookedapp.backend.controller;

import com.bookedapp.backend.config.ApplicationConfig;
import com.bookedapp.backend.dto.request.ReportRequest;
import com.bookedapp.backend.dto.response.ReportResponse;
import com.bookedapp.backend.model.DecisionStatus;
import com.bookedapp.backend.model.User;
import com.bookedapp.backend.repository.UserRepository;
import com.bookedapp.backend.security.JwtAuthenticationFilter;
import com.bookedapp.backend.security.JwtService;
import com.bookedapp.backend.security.SecurityConfig;
import com.bookedapp.backend.service.ReportService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(ReportController.class)
@Import({SecurityConfig.class, ApplicationConfig.class, JwtAuthenticationFilter.class})
class ReportControllerTest {
    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;

    @MockitoBean private ReportService reportService;
    @MockitoBean private UserRepository userRepository;
    @MockitoBean private JwtService jwtService;
    @MockitoBean private UserDetailsService userDetailsService;

    @Test
    @WithMockUser(username = "reporter@test.com")
    void createReport_ShouldReturnReport() throws Exception {
        User user = User.builder().id(1L).email("reporter@test.com").build();
        ReportRequest request = new ReportRequest();
        request.setDescription("Fraud");

        ReportResponse response = ReportResponse.builder().id(50L).decisionStatus(DecisionStatus.PENDING).build();

        when(userRepository.findByEmail("reporter@test.com")).thenReturn(Optional.of(user));
        when(reportService.createReport(eq(1L), any(ReportRequest.class))).thenReturn(response);

        mockMvc.perform(post("/api/reports")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request))
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(50L));
    }

    @Test
    @WithMockUser(username = "admin", roles = "ADMIN")
    void updateReportStatus_ShouldReturnNoContent() throws Exception {
        User admin = User.builder().id(99L).email("admin").build();
        when(userRepository.findByEmail("admin")).thenReturn(Optional.of(admin));

        doNothing().when(reportService).updateReportStatus(eq(1L), eq(DecisionStatus.APPROVED), eq(99L));

        mockMvc.perform(patch("/api/reports/1/status")
                        .param("status", "APPROVED")
                        .with(csrf()))
                .andExpect(status().isNoContent());
    }

    @Test
    @WithMockUser(username = "support", roles = "CUSTOMER_SERVICE")
    void getAllReports_ShouldReturnList_WhenAuthorized() throws Exception {
        ReportResponse report1 = ReportResponse.builder()
                .id(10L)
                .reporterEmail("user1@test.com")
                .description("First issue")
                .decisionStatus(DecisionStatus.PENDING)
                .build();

        ReportResponse report2 = ReportResponse.builder()
                .id(20L)
                .reporterEmail("user2@test.com")
                .description("Second issue")
                .decisionStatus(DecisionStatus.APPROVED)
                .build();

        when(reportService.getAllReports()).thenReturn(List.of(report1, report2));

        mockMvc.perform(get("/api/reports"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].id").value(10L))
                .andExpect(jsonPath("$[0].description").value("First issue"))
                .andExpect(jsonPath("$[1].id").value(20L));
    }
}