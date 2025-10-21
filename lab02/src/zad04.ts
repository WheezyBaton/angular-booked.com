function mergeArrays<T>(arr1: T[], arr2: T[]): T[] | undefined {
      if (!Array.isArray(arr1) || !Array.isArray(arr2)) {
            return undefined;
      }

      // Funkcja sprawdzająca jednolitość typu w tablicy
      const isUniformType = (arr: T[]): boolean => {
            if (arr.length === 0) return true;

            const firstType = typeof arr[0];
            return arr.every((element) => typeof element === firstType);
      };

      // Sprawdź jednolitość typów w obu tablicach
      if (!isUniformType(arr1) || !isUniformType(arr2)) {
            return undefined;
      }

      // Sprawdź zgodność typów między tablicami (jeśli obie nie są puste)
      if (arr1.length > 0 && arr2.length > 0 && typeof arr1[0] !== typeof arr2[0]) {
            return undefined;
      }

      return [...arr1, ...arr2];
}

console.log(mergeArrays([1, 2, 3], [4, 5, 6]));
console.log(mergeArrays(["a", "b"], ["c", "d"]));
console.log(mergeArrays([], [1, 2, 3]));
console.log(mergeArrays([true, false], [true]));

console.log(mergeArrays([1, 2, "3"], [4, 5]));
console.log(mergeArrays([1, 2], ["a", "b"]));
console.log(mergeArrays([1, 2], [3, "4"]));

const obj1 = { name: "John" };
const obj2 = { age: 30 };
console.log(mergeArrays([obj1], [obj2]));
