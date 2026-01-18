import { ChangeDetectionStrategy, Component, ModelSignal, model } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InputNumberModule } from 'primeng/inputnumber';

@Component({
  selector: 'app-person-counter',
  imports: [FormsModule, InputNumberModule],
  templateUrl: './person-counter.component.html',
  styleUrl: './person-counter.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PersonCounterComponent {
  public readonly guests: ModelSignal<number> = model<number>(2);
  public readonly rooms: ModelSignal<number> = model<number>(1);
}
