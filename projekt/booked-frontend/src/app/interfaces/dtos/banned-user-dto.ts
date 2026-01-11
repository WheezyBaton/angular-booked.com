export interface BannedUserDto {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: 'CLIENT' | 'OWNER' | 'ADMIN' | 'CUSTOMER_SERVICE';
}
