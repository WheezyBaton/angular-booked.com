package com.bookedapp.backend.controller;

import com.bookedapp.backend.service.FileService;
import io.swagger.v3.oas.annotations.*;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.*;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;

@RestController
@RequiredArgsConstructor
@Tag(name = "Zarządzanie Plikami", description = "Endpointy do wysyłania i pobierania plików (zdjęć)")
public class FileController {

    private final FileService fileService;

    @Operation(
            summary = "Prześlij plik",
            description = "Umożliwia wgranie pliku (np. zdjęcia) na serwer. Zwraca relatywny URL do zasobu.",
            security = @SecurityRequirement(name = "bearerAuth")
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Plik przesłany pomyślnie",
                    content = @Content(schema = @Schema(type = "string", example = "/uploads/abc-123.jpg"))),
            @ApiResponse(responseCode = "400", description = "Błąd przesyłania pliku (brak pliku lub pusty plik)"),
            @ApiResponse(responseCode = "401", description = "Brak autoryzacji (nieprawidłowy token)"),
            @ApiResponse(responseCode = "403", description = "Brak dostępu"),
            @ApiResponse(responseCode = "500", description = "Wewnętrzny błąd serwera (nieudany zapis pliku)")
    })
    @PostMapping(value = "/api/files/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<String> uploadFile(
            @Parameter(description = "Plik do przesłania", required = true)
            @RequestParam("file") MultipartFile file
    ) {
        String fileUrl = fileService.saveFile(file);
        return ResponseEntity.ok(fileUrl);
    }

    @Operation(
            summary = "Pobierz plik",
            description = "Publiczny endpoint do pobierania lub wyświetlania plików na podstawie nazwy. Nie wymaga autoryzacji."
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Znaleziono plik"),
            @ApiResponse(responseCode = "404", description = "Plik nie istnieje (lub błąd ścieżki)"),
            @ApiResponse(responseCode = "500", description = "Wewnętrzny błąd serwera (problem z odczytem pliku)")
    })
    @GetMapping("/api/uploads/{filename:.+}")
    public ResponseEntity<Resource> serveFile(
            @Parameter(description = "Nazwa pliku (z rozszerzeniem)", example = "test.jpg")
            @PathVariable String filename
    ) {
        Resource resource = fileService.loadFile(filename);

        String contentType = "application/octet-stream";
        try {
            contentType = Files.probeContentType(resource.getFile().toPath());
        } catch (IOException e) {
        }

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType))
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + resource.getFilename() + "\"")
                .body(resource);
    }
}