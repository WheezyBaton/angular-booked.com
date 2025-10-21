"use strict";
var Status;
(function (Status) {
    Status["ACTIVE"] = "ACTIVE";
    Status["INACTIVE"] = "INACTIVE";
})(Status || (Status = {}));
function processData(data) {
    console.log("Name: [".concat(data.name, "], Status: [").concat(data.status, "]"));
    if (data.age >= 18) {
        console.log("Adult");
    }
    else {
        console.log("Minor");
    }
    var sumScores = data.scores.reduce(function (acc, curr) { return acc + curr; }, 0);
    var averageScore = sumScores / data.scores.length;
    console.log("(Average Score: [".concat(averageScore, "])"));
}
var person = {
    name: "Mateusz",
    age: 5,
    isActive: false,
    scores: [1, 2, 3, 4, 5, 6, 6],
    status: Status.ACTIVE,
};
console.log(processData(person));
