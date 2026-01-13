import { Component, inject, input, effect, resource, computed, signal } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule, FormArray, FormGroup } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { MultiSelectModule } from 'primeng/multiselect';
import { InputNumberModule } from 'primeng/inputnumber';
import { CardModule } from 'primeng/card';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { DividerModule } from 'primeng/divider';
import { TooltipModule } from 'primeng/tooltip';
import { PropertyService } from '../../services/property/property.service';
import { UserService } from '../../services/user/user.service';
import { PropertyRequest } from '../../interfaces/dtos/property-request';
import { RoomRequest } from '../../interfaces/dtos/room-request';
import { Room } from '../../interfaces/room';
import { ImageUploadComponent } from '../image-upload/image-upload.component';

@Component({
  selector: 'app-property-form',
  imports: [
    ReactiveFormsModule,
    RouterModule,
    InputTextModule,
    ButtonModule,
    MultiSelectModule,
    InputNumberModule,
    CardModule,
    ToastModule,
    DividerModule,
    TooltipModule,
    ImageUploadComponent,
  ],
  providers: [MessageService],
  templateUrl: './property-form.component.html',
  styleUrl: './property-form.component.scss',
})
export class PropertyFormComponent {
  private fb = inject(FormBuilder);
  private propertyService = inject(PropertyService);
  private userService = inject(UserService);
  private router = inject(Router);
  private messageService = inject(MessageService);

  id = input<string>();

  amenitiesResource = resource({
    loader: () => firstValueFrom(this.propertyService.getAllAmenities()),
  });

  propertyResource = resource({
    params: () => this.id(),

    loader: async ({ params: id }) => {
      if (!id) return undefined;
      return await firstValueFrom(this.propertyService.getProperty(+id));
    },
  });

  uploadedPhotoUrls = signal<string[]>([]);
  isSaving = signal(false);

  isEditMode = computed(() => !!this.id());

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    description: ['', [Validators.required, Validators.minLength(10)]],
    city: ['', Validators.required],
    address: ['', Validators.required],
    amenityNames: [[] as string[]],
    rooms: this.fb.array<FormGroup>([]),
  });

  get roomsArray() {
    return this.form.controls.rooms as FormArray;
  }

  constructor() {
    effect(() => {
      const data = this.propertyResource.value();
      const isLoading = this.propertyResource.isLoading();

      if (data) {
        this.roomsArray.clear();

        if (data.rooms?.length) {
          data.rooms.forEach((room: Room) => {
            const group = this.createRoomGroup();
            group.patchValue(room);
            this.roomsArray.push(group);
          });
        } else {
          this.addRoom();
        }

        this.form.patchValue({
          name: data.name,
          description: data.description,
          city: data.city,
          address: data.address,
          amenityNames: data.amenities || [],
        });

        this.uploadedPhotoUrls.set(data.photoUrls || []);
      } else if (!isLoading && !this.id()) {
        if (this.roomsArray.length === 0) {
          this.addRoom();
        }
      }
    });
  }

  createRoomGroup() {
    return this.fb.group({
      name: ['', Validators.required],
      quantity: [1, [Validators.required, Validators.min(1)]],
      capacity: [2, [Validators.required, Validators.min(1)]],
      pricePerNight: [100, [Validators.required, Validators.min(0)]],
    });
  }

  addRoom() {
    this.roomsArray.push(this.createRoomGroup());
  }

  removeRoom(index: number) {
    this.roomsArray.removeAt(index);
  }

  async onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.messageService.add({
        severity: 'warn',
        summary: 'Uwaga',
        detail: 'Formularz zawiera błędy',
      });
      return;
    }

    if (this.roomsArray.length === 0) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Uwaga',
        detail: 'Musisz dodać przynajmniej jeden pokój',
      });
      return;
    }

    this.isSaving.set(true);

    try {
      const user = await firstValueFrom(this.userService.getMe());
      const formData = this.form.getRawValue();

      const roomsData = formData.rooms as unknown as RoomRequest[];

      const requestData: PropertyRequest = {
        name: formData.name,
        description: formData.description,
        city: formData.city,
        address: formData.address,
        amenityNames: formData.amenityNames,
        rooms: roomsData,
        ownerId: user.id,
        photoUrls: this.uploadedPhotoUrls(),
      };

      if (this.isEditMode()) {
        await firstValueFrom(this.propertyService.updateProperty(+this.id()!, requestData));
        this.messageService.add({
          severity: 'success',
          summary: 'Zaktualizowano',
          detail: 'Zmiany zapisane.',
        });
      } else {
        await firstValueFrom(this.propertyService.createProperty(requestData));
        this.messageService.add({
          severity: 'success',
          summary: 'Utworzono',
          detail: 'Obiekt wysłany do weryfikacji.',
        });
      }

      setTimeout(() => this.router.navigate(['/my-properties']), 1500);
    } catch (err) {
      console.error(err);
      this.messageService.add({
        severity: 'error',
        summary: 'Błąd',
        detail: 'Wystąpił problem podczas zapisu.',
      });
    } finally {
      this.isSaving.set(false);
    }
  }
}
