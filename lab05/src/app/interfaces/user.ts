import { Address } from './address';

export interface User {
  id: string;
  name: string;
  surname: string;
  phoneNumber: string;
  birthDate: string;
  address: Address;
}
