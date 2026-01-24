package com.bookedapp.backend.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.api.io.TempDir;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.core.io.Resource;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class FileServiceTest {

    private FileService fileService;

    @TempDir
    Path tempDir;

    @BeforeEach
    void setUp() {
        fileService = new FileService(tempDir.toString());
    }

    @Test
    void saveFile_ShouldSaveAndReturnFileName() {
        MockMultipartFile file = new MockMultipartFile("file", "test.txt", "text/plain", "Hello".getBytes());

        String fileName = fileService.saveFile(file);

        assertThat(fileName).isNotNull();
        assertThat(fileName).endsWith(".txt");
        assertThat(tempDir.resolve(fileName)).exists();
    }

    @Test
    void loadFile_ShouldReturnResource_WhenFileExists() {
        MockMultipartFile file = new MockMultipartFile("file", "read.txt", "text/plain", "Content".getBytes());
        String fileName = fileService.saveFile(file);

        Resource resource = fileService.loadFile(fileName);

        assertThat(resource.exists()).isTrue();
        assertThat(resource.isReadable()).isTrue();
    }

    @Test
    void loadFile_ShouldThrow_WhenFileDoesNotExist() {
        assertThatThrownBy(() -> fileService.loadFile("nonexistent.txt"))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Plik nie znaleziony");
    }

    @Test
    void saveFile_ShouldThrowRuntimeException_WhenIoExceptionOccurs() throws IOException {
        FileService localFileService = new FileService(tempDir.toString());

        MockMultipartFile file = new MockMultipartFile("file", "test.jpg", "image/jpeg", "content".getBytes());
        MultipartFile spyFile = spy(file);

        doThrow(new IOException("Disk error")).when(spyFile).getInputStream();

        assertThatThrownBy(() -> localFileService.saveFile(spyFile))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Nie udało się zapisać pliku")
                .hasCauseInstanceOf(IOException.class);
    }

    @Test
    void constructor_ShouldThrowRuntimeException_WhenDirectoryCannotBeCreated() {
        Path existingFile = tempDir.resolve("existing-file");
        try {
            Files.createFile(existingFile);
        } catch (IOException e) {
        }

        String pathToString = existingFile.toString();

        assertThatThrownBy(() -> new FileService(pathToString))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Nie można utworzyć katalogu na pliki");
    }
}