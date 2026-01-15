import {
  Component,
  inject,
  input,
  effect,
  resource,
  computed,
  signal,
  ChangeDetectionStrategy,
  InputSignal,
  WritableSignal,
  Signal,
  ResourceRef,
} from '@angular/core';
import {
  FormBuilder,
  Validators,
  ReactiveFormsModule,
  FormArray,
  FormGroup,
  FormControl,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { MessageService } from 'primeng/api';
import { DividerModule } from 'primeng/divider';
import { MessageModule } from 'primeng/message';
import { PropertyService } from '../../services/property/property.service';
import { UserService } from '../../services/user/user.service';
import { PropertyRequest } from '../../interfaces/dtos/property-request';
import { RoomRequest } from '../../interfaces/dtos/room-request';
import { Room } from '../../interfaces/room';
import { PropertyDto } from '../../interfaces/dtos/property-dto';
import { UserDto } from '../../interfaces/dtos/user-dto';
import { ImageUploadComponent } from '../image-upload/image-upload.component';
import { PropertyBasicInfoComponent } from './../property-basic-info/property-basic-info.component';
import { PropertyRoomItemComponent } from './../property-room-item/property-room-item.component';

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

  public readonly amenitiesResource: ResourceRef<string[] | undefined> = resource({
    loader: async (): Promise<string[]> =>
      await firstValueFrom(this.propertyService.getAllAmenities()),
  });

  public readonly propertyResource: ResourceRef<PropertyDto | undefined> = resource({
    params: (): string | undefined => this.id(),
    loader: async ({ params: id }): Promise<PropertyDto | undefined> => {
      if (!id) {
        return undefined;
      }

      return await firstValueFrom(this.propertyService.getProperty(+id));
    },
  });

  public readonly uploadedPhotoUrls: WritableSignal<string[]> = signal<string[]>([]);
  public readonly isSaving: WritableSignal<boolean> = signal<boolean>(false);
  public readonly isEditMode: Signal<boolean> = computed((): boolean => !!this.id());

  public readonly form: FormGroup<{
    name: FormControl<string>;
    description: FormControl<string>;
    city: FormControl<string>;
    address: FormControl<string>;
    amenityNames: FormControl<string[]>;
    rooms: FormArray<FormGroup>;
  }> = this.fb.nonNullable.group({
    name: this.fb.nonNullable.control('', [
      (c: AbstractControl): ValidationErrors | null => Validators.required(c),
      (c: AbstractControl): ValidationErrors | null => Validators.minLength(3)(c),
    ]),
    description: this.fb.nonNullable.control('', [
      (c: AbstractControl): ValidationErrors | null => Validators.required(c),
      (c: AbstractControl): ValidationErrors | null => Validators.minLength(10)(c),
    ]),
    city: this.fb.nonNullable.control('', [
      (c: AbstractControl): ValidationErrors | null => Validators.required(c),
    ]),
    address: this.fb.nonNullable.control('', [
      (c: AbstractControl): ValidationErrors | null => Validators.required(c),
    ]),
    amenityNames: this.fb.nonNullable.control<string[]>([]),
    rooms: this.fb.array<FormGroup>([]),
  });

  public get roomsArray(): FormArray<FormGroup> {
    return this.form.controls.rooms;
  }

  public constructor() {
    effect((): void => {
      const data: PropertyDto | undefined = this.propertyResource.value();
      const isLoading: boolean = this.propertyResource.isLoading();

      if (data) {
        this.patchFormData(data);
      } else if (!isLoading) {
        this.initializeNewForm();
      }
    });
  }

  private patchFormData(data: PropertyDto): void {
    this.roomsArray.clear();
    if (data.rooms.length > 0) {
      data.rooms.forEach((room: Room): void => {
        const group: FormGroup = this.createRoomGroup();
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
      amenityNames: data.amenities,
    });

    this.uploadedPhotoUrls.set(data.photoUrls);
  }

  private initializeNewForm(): void {
    if (this.roomsArray.length === 0) {
      this.addRoom();
    }
  }

  public createRoomGroup(): FormGroup {
    return this.fb.group({
      name: ['', (c: AbstractControl): ValidationErrors | null => Validators.required(c)],
      quantity: [
        1,
        [
          (c: AbstractControl): ValidationErrors | null => Validators.required(c),
          (c: AbstractControl): ValidationErrors | null => Validators.min(1)(c),
        ],
      ],
      capacity: [
        2,
        [
          (c: AbstractControl): ValidationErrors | null => Validators.required(c),
          (c: AbstractControl): ValidationErrors | null => Validators.min(1)(c),
        ],
      ],
      pricePerNight: [
        100,
        [
          (c: AbstractControl): ValidationErrors | null => Validators.required(c),
          (c: AbstractControl): ValidationErrors | null => Validators.min(0)(c),
        ],
      ],
    });
  }

  public addRoom(): void {
    this.roomsArray.push(this.createRoomGroup());
  }

  public removeRoom(index: number): void {
    this.roomsArray.removeAt(index);
  }

  public async onSubmit(): Promise<void> {
    const currentId: string | undefined = this.id();

    if (this.form.invalid || (this.isEditMode() && !currentId)) {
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
      const user: UserDto = await firstValueFrom(this.userService.getMe());
      const formData = this.form.getRawValue();
      const roomsData: RoomRequest[] = formData.rooms as unknown as RoomRequest[];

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

      if (this.isEditMode() && currentId) {
        await firstValueFrom(this.propertyService.updateProperty(+currentId, requestData));
        this.messageService.add({ severity: 'success', summary: 'Zaktualizowano' });
      } else {
        await firstValueFrom(this.propertyService.createProperty(requestData));
        this.messageService.add({ severity: 'success', summary: 'Utworzono' });
      }

      window.setTimeout((): void => {
        void this.router.navigate(['/my-properties']);
      }, 1500);
    } catch (err: unknown) {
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
