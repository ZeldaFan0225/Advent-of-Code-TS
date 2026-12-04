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
    for(let len = 1; len < colors.length; len++) {
        let skip = false;
        let bins: number[] = []
        for(let i = 0; i < colors.length; i++) {
            let bin = bins[i % len]
            if(bin === undefined || bin === -1) {
                bins[i % len] = colors[i]!
            } else if(colors[i]! >= 0) {
                if(colors[i] !== bin) {
                    skip = true;
                    break;
                }
            }
        }
        if(!skip) {
            return bins.length
        }
    }
    return colors.length
}