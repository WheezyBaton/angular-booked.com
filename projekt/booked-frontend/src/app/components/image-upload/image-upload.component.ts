import {
  Component,
  inject,
  model,
  ViewChild,
  ChangeDetectionStrategy,
  ModelSignal,
} from '@angular/core';
import { FileUpload, FileUploadHandlerEvent, FileUploadModule } from 'primeng/fileupload';
import { ButtonModule } from 'primeng/button';
import { MessageService } from 'primeng/api';
import { FileService } from '../../services/file/file.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-image-upload',
  imports: [FileUploadModule, ButtonModule],
  templateUrl: './image-upload.component.html',
  styleUrl: './image-upload.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ImageUploadComponent {
  private readonly fileService: FileService = inject(FileService);
  private readonly messageService: MessageService = inject(MessageService);

  public readonly images: ModelSignal<string[]> = model<string[]>([]);

  @ViewChild('fileUpload') public fileUpload!: FileUpload;

  public onFileUpload(event: FileUploadHandlerEvent): void {
    const files: File[] = event.files;

    for (const file of files) {
      this.fileService.uploadFile(file).subscribe({
        next: (fileName: string): void => {
          this.images.update((current: string[]): string[] => [...current, fileName]);
          this.messageService.add({
            severity: 'success',
            summary: 'Sukces',
            detail: 'Dodano zdjęcie',
          });
        },
        error: (): void => {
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

  public removeImage(index: number): void {
    this.images.update((current: string[]): string[] =>
      current.filter((_: string, i: number): boolean => i !== index),
    );
  }

  public getImageUrl(fileName: string): string {
    return environment.url + `/uploads/` + fileName;
  }
}
