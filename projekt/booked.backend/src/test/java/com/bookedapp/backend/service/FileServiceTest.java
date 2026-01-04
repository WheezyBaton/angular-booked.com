package com.bookedapp.backend.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.core.io.Resource;
import org.springframework.mock.web.MockMultipartFile;

import java.io.IOException;
import java.nio.file.Path;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class FileServiceTest {

    private FileService fileService;

    @TempDir
    Path tempDir;

    @BeforeEach
    void setUp() {
        fileService = new FileService(tempDir.toString());
    }

    @Test
    void saveFile_ShouldSaveAndReturnPath() {
        MockMultipartFile file = new MockMultipartFile("file", "test.txt", "text/plain", "Hello".getBytes());

        String path = fileService.saveFile(file);

        assertThat(path).startsWith("/uploads/");
        assertThat(path).endsWith(".txt");

        String fileName = path.replace("/uploads/", "");
        assertThat(tempDir.resolve(fileName)).exists();
    }

    @Test
    void loadFile_ShouldReturnResource_WhenFileExists() throws IOException {
        MockMultipartFile file = new MockMultipartFile("file", "read.txt", "text/plain", "Content".getBytes());
        String savedPath = fileService.saveFile(file);
        String filename = savedPath.replace("/uploads/", "");

        Resource resource = fileService.loadFile(filename);

        assertThat(resource.exists()).isTrue();
        assertThat(resource.isReadable()).isTrue();
    }

    @Test
    void loadFile_ShouldThrow_WhenFileDoesNotExist() {
        assertThatThrownBy(() -> fileService.loadFile("nonexistent.txt"))
                .isInstanceOf(RuntimeException.class);
    }
}