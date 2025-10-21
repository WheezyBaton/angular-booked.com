function getTotalSales(products) {
      const regions = [...new Set(products.map((item) => item.region))];

      const productsInAllRegions = products.filter((item) => {
            const productRegions = [
                  ...new Set(products.filter((p) => p.product === item.product).map((p) => p.region)),
            ];
            return productRegions.length === regions.length;
      });

      const uniqueProducts = [...new Set(productsInAllRegions.map((item) => item.product))];

      const result = uniqueProducts.map((product) => {
            const totalSales = products
                  .filter((item) => item.product === product)
                  .reduce((sum, current) => sum + current.sales, 0);

            return { product, totalSales };
      });

      return result.sort((a, b) => b.totalSales - a.totalSales);
}

const salesData = [
      { product: "A", region: "North", sales: 100 },
      { product: "A", region: "South", sales: 150 },
      { product: "B", region: "North", sales: 200 },
      { product: "B", region: "South", sales: 250 },
      { product: "C", region: "North", sales: 300 },
      { product: "A", region: "East", sales: 120 },
];

console.log(getTotalSales(salesData));
