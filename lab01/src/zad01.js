function processData(data) {
      const activeObjectSum = data.filter((item) => item.active).reduce((acc, curr) => acc + curr.value, 0);
      const reverseName = data.map((item) => item.name.split("").reverse().join(""));
      const maxId = data.reduce((max, curr) => (curr.id > max ? curr.id : max), data[0].id);
      const valueIfNameLong3 = data.reduce((acc, curr) => (curr.name.length > 3 ? curr.value + acc : acc), 0);

      return {
            activeObjectSum,
            reverseName,
            maxId,
            valueIfNameLong3,
      };
}

const input = [
      { id: 1, name: "John", value: 10, active: true },
      { id: 2, name: "Jane", value: 20, active: false },
      { id: 3, name: "Bob", value: 5, active: true },
];

console.log(processData(input));
