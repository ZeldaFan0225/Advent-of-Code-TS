export const INPUT_SPLIT = " ";

type Button = (num: number) => number

function prepareButton(button: string): Button {
    if (button === "[oct]") {
        return (a: number) => parseInt(a.toString(8), 10);
    } else if (button === "[bksp]") {
        return (a: number) => Math.floor(a / 10)
    } else if (button.includes("->")) {
        const match = /^\[(\d+)->(\d+)\]$/.exec(button)
        if (!match) throw new Error("Invalid button format")
        const [, from, to] = match as unknown as [string, string, string]
        return (a: number) => parseInt(a.toString().replaceAll(from, to))
    }
    const match = /^\[(|\*|\/)(\d+)\]$/.exec(button)
    if (!match) throw new Error("Invalid button format")
    const [, operation, num] = match as unknown as [string, string, string]
    const number = parseInt(num)
    switch (operation) {
        case "": {
            return (a: number) => parseInt(`${a}` + match[2]!)
        }
        case "*": {
            return (a: number) => a * number
        }
        case "/": {
            return (a: number) => Math.floor(a / number)
        }
        default: {
            throw new Error("Unknown instruction")
        }
    }
}

export function part_1(input: string[]): number {
    const buttons = input.map(prepareButton)
    const seen = new Set<number>([0])
    let previous: number[] = [0]
    let sum = 0
    for (let round = 0; round < 3; round++) {
        const next: number[] = []
        for (const num of previous) {
            for (const button of buttons) {
                const newNum = button(num)
                if (!seen.has(newNum)) {
                    seen.add(newNum)
                    sum += newNum
                    next.push(newNum)
                }
            }
        }
        previous = next
    }
    return sum
}


export function part_2(input: string[]): number {
    const buttons = input.map(prepareButton)
    let sum = 0
    const seen = new Uint8Array(10000)
    seen[0] = 1
    let previous: number[] = [0]
    while (previous.length) {
        const next: number[] = []
        for (const num of previous) {
            for (const button of buttons) {
                const newNum = button(num)
                if (newNum <= 9999 && !seen[newNum]) {
                    seen[newNum] = 1
                    sum += newNum
                    next.push(newNum)
                }
            }
        }
        previous = next
    }
    return sum
}