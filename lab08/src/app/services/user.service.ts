import { Injectable } from '@angular/core';
import { Address, UserData, User } from './../interfaces/User';
import { v4 as uuidv4 } from 'uuid';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private readonly STORAGE_KEY = 'users';

  saveUser(userData: UserData, addresses: Address[]): void {
    const users = this.getAllUsers();
    const newUser: User = {
      id: uuidv4(),
      userData: userData,
      address: addresses
    }
    users.push(newUser);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(users))
  }

  getAllUsers(): User[] {
    const users = localStorage.getItem(this.STORAGE_KEY);
    return users ? JSON.parse(users) : [];
  }

  deleteUser(id: string): void {
    const users = this.getAllUsers();
    const usersToSave = users.filter(user => user.id !== id);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(usersToSave))
  }

  deleteUserAddress(userId: string, addressIndex: number): User | null {
    const users = this.getAllUsers();
    const userIndex = users.findIndex(u => u.id === userId);
    if (userIndex > -1) {
      users[userIndex].address.splice(addressIndex, 1);
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(users));
      return users[userIndex];
    }
    return null;
  }

  editUser(id: string, newUserData: UserData, newAddresses: Address[]): void {
    const users = this.getAllUsers();
    const updatedUsers = users.map(user => {
      if (user.id === id) {
        return {
          ...user,
          userData: newUserData,
          address: newAddresses
        }
      }
      return user;
    });
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify((updatedUsers)))
  }
}
