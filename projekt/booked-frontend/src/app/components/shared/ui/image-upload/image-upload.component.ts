import {
  ChangeDetectionStrategy,
  Component,
  ModelSignal,
  Signal,
  inject,
  model,
  viewChild,
} from '@angular/core';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { FileUpload, FileUploadHandlerEvent, FileUploadModule } from 'primeng/fileupload';
import { TooltipModule } from 'primeng/tooltip';
import { environment } from '../../../../../environments/environment';
import { FileService } from '../../../../services/file/file.service';

@Component({
  selector: 'app-image-upload',
  imports: [FileUploadModule, ButtonModule, TooltipModule],
  templateUrl: './image-upload.component.html',
  styleUrl: './image-upload.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ImageUploadComponent {
  private readonly fileService: FileService = inject(FileService);
  private readonly messageService: MessageService = inject(MessageService);

  public readonly images: ModelSignal<string[]> = model<string[]>([]);

  protected readonly fileUpload: Signal<FileUpload> = viewChild.required<FileUpload>('fileUpload');

  protected onFileUpload(event: FileUploadHandlerEvent): void {
    const files: File[] = event.files;

    for (const file of files) {
      this.fileService.uploadFile(file).subscribe({
        next: (fileName: string): void => {
          this.images.update((current) => [...current, fileName]);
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

    this.fileUpload().clear();
  }

  protected removeImage(index: number): void {
    this.images.update((current) => current.filter((_, i) => i !== index));
  }

  protected getImageUrl(fileName: string): string {
    return `${environment.url}/uploads/${fileName}`;
  }
}
