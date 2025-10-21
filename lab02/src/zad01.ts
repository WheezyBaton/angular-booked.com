enum Status {
      ACTIVE = "ACTIVE",
      INACTIVE = "INACTIVE",
}

function processData(data: { name: string; age: number; isActive: boolean; scores: number[]; status: Status }): void {
      console.log(`Name: [${data.name}], Status: [${data.status}]`);

      if (data.age >= 18) {
            console.log("Adult");
      } else {
            console.log("Minor");
      }
      const sumScores: number = data.scores.reduce((acc, curr) => acc + curr, 0);
      const averageScore: number = sumScores / data.scores.length;

      console.log(`(Average Score: [${averageScore}])`);
}

const person: {
      name: string;
      age: number;
      isActive: boolean;
      scores: number[];
      status: Status;
} = {
      name: "Mateusz",
      age: 5,
      isActive: false,
      scores: [1, 2, 3, 4, 5, 6, 6],
      status: Status.ACTIVE,
};

console.log(processData(person));
