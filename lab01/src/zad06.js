class User {
      constructor(name, email) {
            this.name = name;
            this.email = email;
      }

      getDetails() {
            return {
                  name: this.name,
                  email: this.email,
            };
      }
}

class Admin extends User {
      constructor(name, email, permissions) {
            super(name, email);
            this.permissions = permissions;
      }

      getDetails() {
            return {
                  ...super.getDetails(),
                  permissions: this.permissions,
                  role: "Admin",
            };
      }
}

class Guest extends User {
      constructor(name, email) {
            super(name, email);
      }

      getDetails() {
            return {
                  displayName: `Guest: ${this.name}`,
                  contact: `Email: ${this.email}`,
                  accessLevel: "Limited",
            };
      }
}

function printUserDetails(user) {
      const details = user.getDetails();
      console.log("User Details:");
      console.log("-------------");

      for (const [key, value] of Object.entries(details)) {
            if (Array.isArray(value)) {
                  console.log(`${key}: ${value.join(", ")}`);
            } else {
                  console.log(`${key}: ${value}`);
            }
      }
      console.log("");
}

const regularUser = new User("Jan Kowalski", "jan@example.com");
console.log("=== Regular User ===");
printUserDetails(regularUser);

const adminUser = new Admin("Anna Nowak", "anna@example.com", ["create", "update", "delete", "manage_users"]);
console.log("=== Admin User ===");
printUserDetails(adminUser);

const guestUser = new Guest("Tomasz Wiśniewski", "tomasz@example.com");
console.log("=== Guest User ===");
printUserDetails(guestUser);

// Tablica różnych użytkowników
const users = [
      new User("Piotr Zieliński", "piotr@example.com"),
      new Admin("Maria Lewandowska", "maria@example.com", ["read", "write"]),
      new Guest("Krzysztof Wójcik", "krzysztof@example.com"),
];

console.log("=== All Users ===");
users.forEach((user) => printUserDetails(user));
