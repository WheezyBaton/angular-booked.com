package com.bookedapp.backend.controller;

import com.bookedapp.backend.service.FileService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequiredArgsConstructor
public class FileController {

    private final FileService fileService;

    @PostMapping(value = "/api/files/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<String> uploadFile(@RequestParam("file") MultipartFile file) {
        String fileUrl = fileService.saveFile(file);
        return ResponseEntity.ok(fileUrl);
    }

    @GetMapping("/uploads/{filename:.+}")
    public org.springframework.core.io.Resource serveFile(@PathVariable String filename) {
        return fileService.loadFile(filename);
    }
}