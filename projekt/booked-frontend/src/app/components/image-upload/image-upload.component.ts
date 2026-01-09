import { Component, inject, model, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FileUpload, FileUploadHandlerEvent, FileUploadModule } from 'primeng/fileupload';
import { ButtonModule } from 'primeng/button';
import { MessageService } from 'primeng/api';
import { FileService } from '../../services/file/file.service';
import { ToastModule } from 'primeng/toast';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-image-upload',
  imports: [CommonModule, FileUploadModule, ButtonModule, ToastModule],
  providers: [MessageService],
  templateUrl: './image-upload.component.html',
  styleUrl: './image-upload.component.scss',
})
export class ImageUploadComponent {
  private fileService = inject(FileService);
  private messageService = inject(MessageService);

  images = model<string[]>([]);

  @ViewChild('fileUpload') fileUpload!: FileUpload;

  onFileUpload(event: FileUploadHandlerEvent) {
    const files = event.files;

    for (const file of files) {
      this.fileService.uploadFile(file).subscribe({
        next: (fileName: string) => {
          this.images.update((current) => [...current, fileName]);
          this.messageService.add({
            severity: 'success',
            summary: 'Sukces',
            detail: 'Dodano zdjęcie',
          });
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Błąd',
            detail: 'Nie udało się wgrać pliku',
          });
        },
      });
    }

    this.fileUpload.clear();
  }

  removeImage(index: number) {
    this.images.update((current) => current.filter((_, i) => i !== index));
  }

  getImageUrl(fileName: string): string {
    return environment.url + `/uploads/` + fileName;
  }
}
