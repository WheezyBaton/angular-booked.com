async function fetchWithRetries(url, retries) {
      let lastError;

      for (let attempt = 0; attempt <= retries; attempt++) {
            try {
                  const response = await fetch(url);
                  if (!response.ok) {
                        throw new Error(`HTTP error! status: ${response.status}`);
                  }

                  return await response.json();
            } catch (error) {
                  lastError = error;

                  // Jeśli to nie ostatnia próba, czekamy przed ponowieniem
                  if (attempt < retries) {
                        const delay = Math.pow(2, attempt) * 1000;
                        console.log(`Attempt ${attempt + 1} failed. Retrying in ${delay}ms...`);
                        await new Promise((resolve) => setTimeout(resolve, delay));
                  }
            }
      }

      throw new Error(`Failed after ${retries + 1} attempts: ${lastError.message}`);
}

fetchWithRetries("https://jsonplaceholder.typicode.com/todos", 3)
      .then((data) => console.log(data))
      .catch((error) => console.error("Failed to fetch data:", error));
