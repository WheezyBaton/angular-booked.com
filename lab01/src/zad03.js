function transformData(orders, transformFunction) {
      return orders
            .filter((order) => order.status === "completed")
            .map(transformFunction)
            .reduce((total, order) => total + order.amount, 0);
}

const orders = [
      { id: 1, amount: 100, status: "completed" },
      { id: 2, amount: 200, status: "pending" },
      { id: 3, amount: 150, status: "completed" },
      { id: 4, amount: 300, status: "canceled" },
      { id: 5, amount: 250, status: "completed" },
];

// Funkcja transformująca - przykładowe implementacje:

// 1. Prosta transformacja - dodanie podatku 23%
const withTax = (order) => ({
      ...order,
      amount: order.amount * 1.23,
});

// 2. Transformacja z rabatem dla większych zamówień
const withDiscount = (order) => ({
      ...order,
      amount: order.amount > 200 ? order.amount * 0.9 : order.amount,
});

// 3. Transformacja dodająca dodatkowe pole
const withShipping = (order) => ({
      ...order,
      amount: order.amount + 15, // koszt dostawy
      shipping: 15,
});

console.log(transformData(orders, withTax));
// Wynik: (100*1.23 + 150*1.23 + 250*1.23) = 615

console.log(transformData(orders, withDiscount));
// Wynik: 100 + 150 + (250*0.9) = 475

console.log(transformData(orders, withShipping));
// Wynik: (100+15) + (150+15) + (250+15) = 545
