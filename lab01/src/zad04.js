async function processQueue(tasks, maxConcurrent) {
      const results = [];
      let currentIndex = 0;

      // Funkcja wykonująca pojedyncze zadanie
      async function executeTask(index) {
            try {
                  const result = await tasks[index]();
                  results[index] = result;
            } catch (error) {
                  results[index] = error;
            }
      }

      // Funkcja wykonująca grupę zadań równolegle
      async function executeBatch() {
            const batch = [];

            // Tworzymy batch zadań do wykonania równolegle
            while (currentIndex < tasks.length && batch.length < maxConcurrent) {
                  const taskIndex = currentIndex++;
                  batch.push(executeTask(taskIndex));
            }

            // Czekamy na ukończenie całego batcha
            if (batch.length > 0) {
                  await Promise.all(batch);
                  // Po ukończeniu batcha, uruchamiamy następny
                  await executeBatch();
            }
      }

      await executeBatch();
      return results;
}

// Funkcja pomocnicza do tworzenia zadań z opóźnieniem
function createTask(name, delay, shouldFail = false) {
      return () =>
            new Promise((resolve, reject) => {
                  setTimeout(() => {
                        console.log(`Zadanie ${name} zakończone po ${delay}ms`);
                        if (shouldFail) {
                              reject(new Error(`Błąd w zadaniu ${name}`));
                        } else {
                              resolve(`Wynik z ${name}`);
                        }
                  }, delay);
            });
}

async function example() {
      const tasks = [
            createTask("A", 1000),
            createTask("B", 500),
            createTask("C", 800),
            createTask("D", 300),
            createTask("E", 1200),
            createTask("F", 400),
      ];

      console.log("Uruchamianie zadań z maxConcurrent = 2...");
      const results = await processQueue(tasks, 2);
      console.log("Wszystkie zadania zakończone:");
      console.log(results);
}

example();
