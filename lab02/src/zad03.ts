class Employee {
      private name: string;
      private salary: number;

      constructor(name: string, salary: number) {
            this.name = name;
            this.salary = salary;
      }

      public getDetails() {
            return { name: this.name, salary: this.salary };
      }
}

class Manager extends Employee {
      public department: string;

      constructor(name: string, salary: number, department: string) {
            super(name, salary);
            this.department = department;
      }

      public getDetails() {
            return { ...super.getDetails(), department: this.department };
      }
}

class Developer extends Employee {
      public programmingLanguages: string[];

      constructor(name: string, salary: number, programmingLanguages: string[]) {
            super(name, salary);
            this.programmingLanguages = programmingLanguages;
      }

      public getDetails() {
            return { ...super.getDetails(), programmingLanguages: this.programmingLanguages };
      }
}

function printEmployeeDetails(
      employee: Employee
):
      | { name: string; salary: number }
      | { name: string; salary: number; department: string }
      | { name: string; salary: number; programmingLanguages: string[] } {
      return employee.getDetails();
}

const manager = new Manager("Jan Kowalski", 15000, "IT");
const developer = new Developer("Anna Nowak", 12000, ["JavaScript", "TypeScript"]);

console.log(printEmployeeDetails(manager));
console.log(printEmployeeDetails(developer));
