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
import { Observable, forkJoin } from 'rxjs';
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

    if (files.length === 0) {
      return;
    }

    const uploadObservables: Observable<string>[] = files.map((file: File) =>
      this.fileService.uploadFile(file),
    );

    forkJoin(uploadObservables).subscribe({
      next: (newFileNames: string[]) => {
        this.images.update((current: string[]) => [...current, ...newFileNames]);

        this.messageService.add({
          severity: 'success',
          summary: 'Sukces',
          detail: 'Pomyślnie dodano zdjęcia',
        });

        this.fileUpload().clear();
      },
    });
  }

  protected removeImage(index: number): void {
    this.images.update((current: string[]) => current.filter((_, i: number) => i !== index));
  }

  protected getImageUrl(fileName: string): string {
    return `${environment.url}/uploads/${fileName}`;
  }
}
