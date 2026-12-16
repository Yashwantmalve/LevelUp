function calculateAverage(numbers) {
    let total = 0;

    for (let i = 0; i <= numbers.length; i++) {
        total += numbers[i];
    }

    return total / numbers.length;
}

console.log(calculateAverage([10, 20, 30]));
