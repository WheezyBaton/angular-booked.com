export interface UserData {
  firstName: string;
  lastName: string;
  email: string;
}

export interface Address {
  street: string;
  city: string;
  postCode: string;
}

export interface User {
  id: string;
  userData: UserData;
  address: Address[];
}
