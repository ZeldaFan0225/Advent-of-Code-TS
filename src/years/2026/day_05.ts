export const INPUT_SPLIT = " ";

type Button  = (num: number) => number

function prepareButton(button: string): Button {
    if (button === "[oct]") {
        return (a: number) => parseInt(a.toString(8), 10);
    } else if (button == "[bksp]") {
        return (a: number) => Math.floor(a / 10)
    } else if (button.includes("->")) {
        const match = /\[(\d+)->(\d+)\]/.exec(button)
        if (!match || typeof match[1] !== "string" || typeof match[2] !== "string") throw new Error("Invalid button format")
        return (a: number) => parseInt(a.toString().replaceAll(match[1]!, match[2]!))
    }
    const match = /\[(|\*|\/)(\d+)\]/.exec(button)
    if (!match || typeof match[1] !== "string" || typeof match[2] !== "string") throw new Error("Invalid button format")
    switch (match[1]) {
        case "": {
            return (a: number) => parseInt(`${a}` + match[2]!)
        }
        case "*": {
            return (a: number) => a * parseInt(match[2]!)
        }
        case "/": {
            return (a: number) => Math.floor(a / parseInt(match[2]!))
        }
        default: {
            throw new Error("Unknown instsruction")
        }
    }
}

export function part_1(input: string[]): number {
    const buttons = input.map(prepareButton)
    const results: Set<number>[] = [new Set([0])]
    for (let round = 0; round < 3; round++) {
        let foundNumbers = new Set<number>()
        const previousNumbers = results[round]!
        for (const num of previousNumbers) {
            for (const button of buttons) {
                foundNumbers.add(button(num))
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
    const buttons = input.map(prepareButton)
    const masterSet = new Set<number>()
    let previousSet = new Set<number>([0])
    while (previousSet.size) {
        let newSet = new Set<number>()
        for (const num of previousSet) {
            for (const button of buttons) {
                const newNum = button(num)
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