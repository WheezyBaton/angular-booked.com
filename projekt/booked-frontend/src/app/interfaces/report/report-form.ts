import { FormControl } from "@angular/forms";
import { ReasonOption } from "./reason-option";

export interface ReportForm {
  readonly reason: FormControl<ReasonOption | null>;
  readonly description: FormControl<string | null>;
}
