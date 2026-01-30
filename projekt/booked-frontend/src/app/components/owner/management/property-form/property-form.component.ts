import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  ResourceRef,
  Signal,
  WritableSignal,
  computed,
  effect,
  inject,
  input,
  resource,
  signal,
} from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
  AbstractControl,
} from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { DividerModule } from 'primeng/divider';
import { MessageModule } from 'primeng/message';
import { firstValueFrom } from 'rxjs';
import { PropertyDto } from '../../../../interfaces/property/property-dto';
import { PropertyRequest } from '../../../../interfaces/property/property-request';
import { PropertyService } from '../../../../services/property/property.service';
import { UserService } from '../../../../services/user/user.service';
import { ImageUploadComponent } from '../../../shared/ui/image-upload/image-upload.component';
import { PropertyBasicInfoComponent } from '../property-basic-info/property-basic-info.component';
import { PropertyRoomItemComponent } from '../../../properties/details/property-room-item/property-room-item.component';
import { PropertyForm } from '../../../../interfaces/property/property-form';
import { RoomForm } from '../../../../interfaces/property/room/room-form';
import { BaseRoom } from '../../../../interfaces/property/room/base-room';

@Component({
  selector: 'app-property-form',
  imports: [
    ReactiveFormsModule,
    RouterModule,
    ButtonModule,
    CardModule,
    DividerModule,
    MessageModule,
    ImageUploadComponent,
    PropertyBasicInfoComponent,
    PropertyRoomItemComponent,
  ],
  templateUrl: './property-form.component.html',
  styleUrl: './property-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PropertyFormComponent {
  private readonly fb: FormBuilder = inject(FormBuilder);
  private readonly propertyService: PropertyService = inject(PropertyService);
  private readonly userService: UserService = inject(UserService);
  private readonly router: Router = inject(Router);
  private readonly messageService: MessageService = inject(MessageService);

  public readonly id: InputSignal<string | undefined> = input<string | undefined>(undefined);

  protected readonly amenitiesResource: ResourceRef<string[] | undefined> = resource({
    loader: async (): Promise<string[]> =>
      await firstValueFrom(this.propertyService.getAllAmenities()),
  });

  protected readonly propertyResource: ResourceRef<PropertyDto | undefined> = resource({
    params: (): string | undefined => this.id(),
    loader: async ({ params: id }): Promise<PropertyDto | undefined> => {
      if (!id) {
        return undefined;
      }

      return await firstValueFrom(this.propertyService.getProperty(+id));
    },
  });

  protected readonly uploadedPhotoUrls: WritableSignal<string[]> = signal<string[]>([]);
  protected readonly isSaving: WritableSignal<boolean> = signal<boolean>(false);
  protected readonly isEditMode: Signal<boolean> = computed(() => !!this.id());

  protected readonly form: FormGroup<PropertyForm> = this.fb.nonNullable.group<PropertyForm>({
    name: this.fb.nonNullable.control('', [Validators.required, Validators.minLength(3)]),
    description: this.fb.nonNullable.control('', [Validators.required, Validators.minLength(10)]),
    city: this.fb.nonNullable.control('', Validators.required),
    address: this.fb.nonNullable.control('', Validators.required),
    amenities: this.fb.nonNullable.control<string[]>([]),
    rooms: this.fb.array<FormGroup<RoomForm>>([]),
  });

  protected get roomsArray(): FormArray<FormGroup<RoomForm>> {
    return this.form.controls.rooms;
  }

  public constructor() {
    effect(() => {
      const data = this.propertyResource.value();
      if (data) {
        this.patchFormData(data);
      } else if (!this.propertyResource.isLoading() && !this.id()) {
        this.initializeNewForm();
      }
    });
  }

  protected addRoom(): void {
    this.roomsArray.push(this.createRoomGroup());
  }

  protected removeRoom(index: number): void {
    this.roomsArray.removeAt(index);
  }

  protected async onSubmit(): Promise<void> {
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
      await this.saveProperty(this.id());
    } finally {
      this.isSaving.set(false);
    }
  }

  private async saveProperty(currentId: string | undefined): Promise<void> {
    const user = await firstValueFrom(this.userService.getMe());
    const formData = this.form.getRawValue();

    const roomsData: BaseRoom[] = formData.rooms.map((room) => ({
      name: room.name ?? '',
      quantity: room.quantity ?? 1,
      capacity: room.capacity ?? 2,
      pricePerNight: room.pricePerNight ?? 0,
    }));

    const requestData: PropertyRequest = {
      name: formData.name,
      description: formData.description,
      city: formData.city,
      address: formData.address,
      amenities: formData.amenities,
      rooms: roomsData,
      ownerId: user.id,
      photoUrls: this.uploadedPhotoUrls(),
    };

    if (this.isEditMode() && currentId) {
      await firstValueFrom(this.propertyService.updateProperty(+currentId, requestData));
      this.messageService.add({ severity: 'success', summary: 'Zaktualizowano' });
    } else {
      await firstValueFrom(this.propertyService.createProperty(requestData));
      this.messageService.add({ severity: 'success', summary: 'Utworzono' });
    }

    setTimeout(() => void this.router.navigate(['/owner/properties']), 1500);
  }

  private patchFormData(data: PropertyDto): void {
    this.roomsArray.clear();
    if (data.rooms.length > 0) {
      data.rooms.forEach((room) => {
        const group = this.createRoomGroup();
        group.patchValue(room);
        this.roomsArray.push(group);
      });
    } else {
      this.addRoom();
    }

    const patchData: Pick<PropertyDto, 'name' | 'description' | 'city' | 'address' | 'amenities'> =
      {
        name: data.name,
        description: data.description,
        city: data.city,
        address: data.address,
        amenities: data.amenities,
      };
    this.form.patchValue(patchData);
    this.uploadedPhotoUrls.set(data.photoUrls);
  }

  private initializeNewForm(): void {
    if (this.roomsArray.length === 0) {
      this.addRoom();
    }
  }

  private createRoomGroup(): FormGroup<RoomForm> {
    return this.fb.nonNullable.group<RoomForm>({
      name: this.fb.nonNullable.control('', Validators.required),
      quantity: this.fb.nonNullable.control(1, [Validators.required, Validators.min(1)]),
      capacity: this.fb.nonNullable.control(2, [Validators.required, Validators.min(1)]),
      pricePerNight: this.fb.nonNullable.control(100, [Validators.required, Validators.min(0)]),
    });
  }

  private isRoomGroup(control: AbstractControl): control is FormGroup<RoomForm> {
    return control instanceof FormGroup && control.contains('name');
  }

  protected resolveRoomGroup(control: AbstractControl): FormGroup<RoomForm> {
    if (this.isRoomGroup(control)) {
      return control;
    }

    throw new Error('Oczekiwano FormGroup w tablicy pokoi');
  }
}
