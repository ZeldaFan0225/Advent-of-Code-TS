export const INPUT_SPLIT = undefined;

function getColorNumber(step: string) {
    switch (step) {
        case "r": return 0;
        case "o": return 1;
        case "y": return 2;
        case "g": return 3;
        case "b": return 4;
        case "v": return 5;
        case "?": return -1;
        default: throw new Error("Invalid Input");
    }
}

export function part_1(input: string): number {
    let sum = 0;
    for(const barcode of input.split("\n")) {
        sum += processBarcode(barcode.split("").map(getColorNumber))
    }
    return sum
}

export function part_2(input: string): number {
    return processBarcode(input.replaceAll("\n", "").trim().split("").map(getColorNumber))
}

function processBarcode(colors: number[]): number {
    let bins: Set<number>[] = []
    let min = Infinity
    for(let len = 1; len < colors.length; len++) {
        for(let i = 0; i < colors.length; i++) {
            let set = bins[i % len] || new Set()
            if(colors[i]! > -1) {
                set.add(colors[i]!)
            }
            bins[i % len] = set
        }
        if(bins.every(b => b.size <= 1) && bins.length < min) {
            min = bins.length
        }
        bins = []
    }
    return !Number.isFinite(min) ? colors.length : min;
}