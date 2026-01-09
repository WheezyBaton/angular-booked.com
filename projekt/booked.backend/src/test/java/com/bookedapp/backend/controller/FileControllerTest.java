package com.bookedapp.backend.controller;

import com.bookedapp.backend.repository.UserRepository;
import com.bookedapp.backend.security.JwtAuthenticationFilter;
import com.bookedapp.backend.security.JwtService;
import com.bookedapp.backend.security.SecurityConfig;
import com.bookedapp.backend.service.FileService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(FileController.class)
@Import({SecurityConfig.class, JwtAuthenticationFilter.class})
class FileControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private FileService fileService;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private UserDetailsService userDetailsService;

    @MockitoBean
    private AuthenticationProvider authenticationProvider;

    @MockitoBean
    private UserRepository userRepository;

    @Test
    @WithMockUser
    void uploadFile_ShouldReturnUrl() throws Exception {
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "test.jpg",
                MediaType.IMAGE_JPEG_VALUE,
                "content".getBytes()
        );

        when(fileService.saveFile(any())).thenReturn("/uploads/test.jpg");

        mockMvc.perform(multipart("/api/files/upload")
                        .file(file)
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(content().string("/uploads/test.jpg"));
    }

    @Test
    void getFile_ShouldReturnResource() throws Exception {
        Resource resource = new ByteArrayResource("test content".getBytes());
        when(fileService.loadFile("test.jpg")).thenReturn(resource);

        mockMvc.perform(get("/api/uploads/test.jpg"))
                .andExpect(status().isOk())
                .andExpect(content().bytes("test content".getBytes()));
    }
}