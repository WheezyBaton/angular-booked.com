import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { PropertyService } from '../../services/property/property.service';
import { UserService } from '../../services/user/user.service';
import { PropertyRequest } from '../../interfaces/dtos/property-request';
import { firstValueFrom } from 'rxjs';
import { ImageUploadComponent } from '../image-upload/image-upload.component';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { MultiSelectModule } from 'primeng/multiselect';
import { InputNumberModule } from 'primeng/inputnumber';
import { CardModule } from 'primeng/card';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { DividerModule } from 'primeng/divider';
import { TooltipModule } from 'primeng/tooltip';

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
export class PropertyFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private propertyService = inject(PropertyService);
  private userService = inject(UserService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private messageService = inject(MessageService);

  form: FormGroup;
  isEditMode = signal(false);
  propertyId: number | null = null;
  isLoading = signal(false);

  amenitiesOptions = signal<string[]>([]);
  uploadedPhotoUrls = signal<string[]>([]);

  constructor() {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      city: ['', Validators.required],
      address: ['', Validators.required],
      amenityNames: [[]],
      rooms: this.fb.array([]),
    });
  }

  get roomsArray() {
    return this.form.get('rooms') as FormArray;
  }

  async ngOnInit() {
    this.loadAmenities();

    const idParam = this.route.snapshot.paramMap.get('id');

    if (idParam) {
      this.isEditMode.set(true);
      this.propertyId = Number(idParam);
      await this.loadPropertyData(this.propertyId);
    } else {
      this.addRoom();
    }
  }

  loadAmenities() {
    this.propertyService.getAllAmenities().subscribe({
      next: (data) => this.amenitiesOptions.set(data),
      error: () =>
        this.messageService.add({
          severity: 'error',
          summary: 'Błąd',
          detail: 'Nie udało się pobrać listy udogodnień',
        }),
    });
  }

  async loadPropertyData(id: number) {
    this.isLoading.set(true);
    try {
      const property = await firstValueFrom(this.propertyService.getProperty(id));

      this.form.patchValue({
        name: property.name,
        description: property.description,
        city: property.city,
        address: property.address,
        amenityNames: property.amenities || [],
      });

      this.uploadedPhotoUrls.set(property.photoUrls || []);

      this.roomsArray.clear();
      if (property.rooms && property.rooms.length > 0) {
        property.rooms.forEach((room) => {
          this.addRoom();
          const lastIndex = this.roomsArray.length - 1;
          this.roomsArray.at(lastIndex).patchValue({
            name: room.name,
            quantity: room.quantity,
            capacity: room.capacity,
            pricePerNight: room.pricePerNight,
          });
        });
      } else {
        this.addRoom();
      }
    } catch (err) {
      console.error('Błąd podczas ładowania danych obiektu:', err);
      this.messageService.add({
        severity: 'error',
        summary: 'Błąd',
        detail: 'Nie znaleziono obiektu',
      });
      setTimeout(() => this.router.navigate(['/']), 2000);
    } finally {
      this.isLoading.set(false);
    }
  }

  createRoomGroup(): FormGroup {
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

    this.isLoading.set(true);

    try {
      const user = await firstValueFrom(this.userService.getMe());

      const requestData: PropertyRequest = {
        ...this.form.getRawValue(),
        ownerId: user.id,
        photoUrls: this.uploadedPhotoUrls(),
      };

      if (this.isEditMode() && this.propertyId) {
        await firstValueFrom(this.propertyService.updateProperty(this.propertyId, requestData));
        this.messageService.add({
          severity: 'success',
          summary: 'Zaktualizowano',
          detail: 'Zmiany zostały zapisane.',
        });
      } else {
        await firstValueFrom(this.propertyService.createProperty(requestData));
        this.messageService.add({
          severity: 'success',
          summary: 'Utworzono',
          detail: 'Obiekt został wysłany do weryfikacji.',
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
      this.isLoading.set(false);
    }
  }
}
