interface Product {
      readonly id: number;
      readonly name: string;
      readonly price: number;
}

interface DigitaProduct extends Product {
      readonly fileSizeMB: number;
      readonly downloadLink: string;
}

interface PhysicalProduct extends Product {
      readonly weightKg: number;
      readonly dimensions: {
            X: number;
            Y: number;
            Z: number;
      };
}

function getProductSummary(product: DigitaProduct | PhysicalProduct): void {
      if ("fileSizeMB" in product) {
            const summaryDigitalProduct: {
                  id: number;
                  name: string;
                  price: number;
                  fileSizeMB: number;
                  downloadLink: string;
                  fileSizeKB: number;
                  downloadLinkLength: number;
            } = {
                  id: product.id,
                  name: product.name,
                  price: product.price,
                  fileSizeMB: product.fileSizeMB,
                  downloadLink: product.downloadLink,
                  fileSizeKB: product.fileSizeMB * 1024,
                  downloadLinkLength: product.downloadLink.length,
            };

            console.log(summaryDigitalProduct);
      } else if ("weightKg" in product) {
            const summaryPhysicalProduct: {
                  id: number;
                  name: string;
                  price: number;
                  weightKg: number;
                  dimensions: {
                        X: number;
                        Y: number;
                        Z: number;
                  };
                  weightG: number;
                  cubeDiamensions: number;
            } = {
                  id: product.id,
                  name: product.name,
                  price: product.price,
                  weightKg: product.weightKg,
                  dimensions: {
                        X: product.dimensions.X,
                        Y: product.dimensions.Y,
                        Z: product.dimensions.Z,
                  },
                  weightG: product.weightKg * 1000,
                  cubeDiamensions: product.dimensions.X * product.dimensions.Y * product.dimensions.Z,
            };

            console.log(summaryPhysicalProduct);
      }
}

// Przykład dla produktu cyfrowego
const ebook: DigitaProduct = {
      id: 1,
      name: "JavaScript Guide",
      price: 29.99,
      fileSizeMB: 15,
      downloadLink: "https://example.com/download/ebook-javascript",
};

getProductSummary(ebook);

// Przykład dla produktu fizycznego
const book: PhysicalProduct = {
      id: 2,
      name: "Physical JavaScript Book",
      price: 49.99,
      weightKg: 0.7,
      dimensions: {
            X: 20,
            Y: 25,
            Z: 3,
      },
};

getProductSummary(book);
