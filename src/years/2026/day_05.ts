export const INPUT_SPLIT = " ";


function processButton(number: number, button: string): number {
    if (button === "[oct]") {
        return parseInt(number.toString(8), 10);
    } else if (button == "[bksp]") {
        return Math.floor(number / 10)
    } else if (button.includes("->")) {
        const match = /\[(\d+)->(\d+)\]/.exec(button)
        if (!match || typeof match[1] !== "string" || typeof match[2] !== "string") throw new Error("Invalid button format")
        return parseInt(number.toString().replaceAll(match[1], match[2]))
    }
    const match = /\[(|\*|\/)(\d+)\]/.exec(button)
    if (!match || typeof match[1] !== "string" || typeof match[2] !== "string") throw new Error("Invalid button format")
    switch (match[1]) {
        case "": {
            return parseInt(`${number}` + match[2])
        }
        case "*": {
            return number * parseInt(match[2])
        }
        case "/": {
            return Math.floor(number / parseInt(match[2]))
        }
        default: {
            throw new Error("Unknown instsruction")
        }
    }
}

export function part_1(input: string[]): number {
    const results: Set<number>[] = [new Set([0])]
    for (let round = 0; round < 3; round++) {
        let foundNumbers = new Set<number>()
        const previousNumbers = results[round]!
        for (const num of previousNumbers) {
            for (const button of input) {
                foundNumbers.add(processButton(num, button))
            }
        }
        results.push(foundNumbers)
    }
    let sum = 0;
    for (const number of new Set(results.map(r => [...r.values()]).flat()).values()) {
        sum += number
    }
    return sum
}


export function part_2(input: string[]): number {
    const masterSet = new Set<number>()
    let previousSet = new Set<number>([0])
    while (previousSet.size) {
        let newSet = new Set<number>()
        for (const num of previousSet) {
            for (const button of input) {
                const newNum = processButton(num, button)
                if (newNum <= 9999) {
                    if(!masterSet.has(newNum)) {
                        newSet.add(newNum)
                    }
                    masterSet.add(newNum)
                }
            }
        }
        previousSet = newSet
    }
    let sum = 0;
    for (const number of masterSet) {
        sum += number
    }
    return sum
}