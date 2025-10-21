function validateObject<T>(obj: any, schema: { [K in keyof T]: string }): boolean {
      // Sprawdź czy obj jest obiektem i nie jest null
      if (typeof obj !== "object" || obj === null) {
            return false;
      }

      // Iteruj przez wszystkie klucze schematu
      for (const key in schema) {
            const expectedType = schema[key];

            // Sprawdź czy obiekt ma wymagany klucz
            if (!(key in obj)) {
                  return false;
            }

            const value = obj[key];
            let actualType: string;

            // Określ typ wartości
            if (Array.isArray(value)) {
                  actualType = "array";
            } else if (value === null) {
                  actualType = "null";
            } else {
                  actualType = typeof value;
            }

            // Porównaj oczekiwany typ z rzeczywistym typem
            if (actualType !== expectedType) {
                  return false;
            }
      }

      return true;
}
// Definicja schematu
const personSchema = {
      name: "string",
      age: "number",
      isActive: "boolean",
};

// Poprawne obiekty
console.log(validateObject({ name: "John", age: 30, isActive: true }, personSchema)); // true
console.log(validateObject({ name: "Alice", age: 25, isActive: false, extraProp: "ignored" }, personSchema)); // true

// Niepoprawne obiekty
console.log(validateObject({ name: "John", age: "30", isActive: true }, personSchema)); // false (age nie jest number)
console.log(validateObject({ name: "John", age: 30 }, personSchema)); // false (brak isActive)
console.log(validateObject("not an object", personSchema)); // false
console.log(validateObject(null, personSchema)); // false

// Schemat z różnymi typami
const productSchema = {
      title: "string",
      price: "number",
      inStock: "boolean",
      tags: "array",
      details: "object",
};

console.log(
      validateObject(
            {
                  title: "Laptop",
                  price: 999.99,
                  inStock: true,
                  tags: ["electronics", "computers"],
                  details: { color: "black", weight: 2.5 },
            },
            productSchema
      )
); // true
