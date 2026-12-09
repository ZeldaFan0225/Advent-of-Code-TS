export const INPUT_SPLIT = "\n";

function repairMap(input: string[]): string[] {
    // loop over the circumfrence of the map
    let count = 1;
    while(count > 0) {
        count = 0;
        for(let y = 0; y < input.length; y++) {
            for(let x = 0; x < input[y]!.length; x++) {
                const char = input[y]![x]!
                const target = determineTrace(y, x, input)
                if(char !== target) {
                    input[y] = input[y]!.substring(0, x) + target + input[y]!.substring(x + 1)
                    count++;
                }
            }
        }
    }
    return input
}

// explicitly obstructed or out of map is obstructed
const obstructed = ["#", undefined]
const obstructedTop = [...obstructed, "L", "J", "-"]
const obstructedBottom = [...obstructed, "F", "7", "-"]
const obstructedLeft = [...obstructed, "7", "J", "|"]
const obstructedRight = [...obstructed, "F", "L", "|"]
const connectingTop = ["F", "7", "|"]
const connectingBottom = ["L", "J", "|"]
const connectingLeft = ["F", "L", "-"]
const connectingRight = ["7", "J", "-"]
const traceChars = ["F", "7", "L", "J", "-", "|"]
function determineTrace(y: number, x: number, input: string[]) {
    if(input[y]![x]! !== ".") return input[y]![x]!;
    if(y === 0 && x === 0) return "F";
    if(y === 0 && x === input[y]!.length - 1) return "7";
    if(y === input.length - 1 && x === 0) return "L";
    if(y === input.length - 1 && x === input[y]!.length - 1) return "J";

    // check for every possible character if it works.
    // if there is only one true in the array that is the definite answer for this position.
    const byObstruction = traceChars.map(char => {
        switch (char) {
            case "F": {
                // check if an f would work here
                if(obstructedRight.includes(input[y]![x + 1]!)) return false;
                if(obstructedBottom.includes(input[y + 1]?.[x]!)) return false;
                return true;
            }
            case "7": {
                // check if a 7 would work here
                if(obstructedLeft.includes(input[y]![x - 1]!)) return false;
                if(obstructedBottom.includes(input[y + 1]?.[x]!)) return false;
                return true;
            }
            case "L": {
                // check if an L would work here
                if(obstructedRight.includes(input[y]![x + 1]!)) return false;
                if(obstructedTop.includes(input[y - 1]?.[x]!)) return false;
                return true;
            }
            case "J": {
                // check if a J would work here
                if(obstructedLeft.includes(input[y]![x - 1]!)) return false;
                if(obstructedTop.includes(input[y - 1]?.[x]!)) return false;
                return true;
            }
            case "-": {
                // check if a - would work here
                if(obstructedLeft.includes(input[y]![x - 1]!)) return false;
                if(obstructedRight.includes(input[y]![x + 1]!)) return false;
                return true;
            }
            case "|": {
                // check if a | would work here
                if(obstructedTop.includes(input[y - 1]?.[x]!)) return false;
                if(obstructedBottom.includes(input[y + 1]?.[x]!)) return false;
                return true;
            }
        }
        return false;
    })

    if(byObstruction.filter(r => r).length === 1) {
        return traceChars[byObstruction.indexOf(true)];
    }

    const byConnection = traceChars.map(char => {
        switch (char) {
            case "F": {
                // check if an f would work here
                if(!connectingRight.includes(input[y]![x + 1]!)) return false;
                if(!connectingBottom.includes(input[y + 1]?.[x]!)) return false;
                return true;
            }
            case "7": {
                // check if a 7 would work here
                if(!connectingLeft.includes(input[y]![x - 1]!)) return false;
                if(!connectingBottom.includes(input[y + 1]?.[x]!)) return false;
                return true;
            }
            case "L": {
                // check if an L would work here
                if(!connectingRight.includes(input[y]![x + 1]!)) return false;
                if(!connectingTop.includes(input[y - 1]?.[x]!)) return false;
                return true;
            }
            case "J": {
                // check if a J would work here
                if(!connectingLeft.includes(input[y]![x - 1]!)) return false;
                if(!connectingTop.includes(input[y - 1]?.[x]!)) return false;
                return true;
            }
            case "-": {
                // check if a - would work here
                if(!connectingLeft.includes(input[y]![x - 1]!)) return false;
                if(!connectingRight.includes(input[y]![x + 1]!)) return false;
                return true;
            }
            case "|": {
                // check if a | would work here
                if(!connectingTop.includes(input[y - 1]?.[x]!)) return false;
                if(!connectingBottom.includes(input[y + 1]?.[x]!)) return false;
                return true;
            }
        }
        return false;
    })

    if(byConnection.filter(r => r).length === 1) {
        return traceChars[byConnection.indexOf(true)];
    }

    return input[y]![x]!;
}

const COST_MAP: Record<string, number> = {
    "F": 5,
    "7": 7,
    "L": 11,
    "J": 13,
    "-": 3,
    "|": 2
}
function calculateMapCost(input: string[]): number {
    let cost = 0;
    for(let y = 0; y < input.length; y++) {
        for(let x = 0; x < input[y]!.length; x++) {
            let factor = 1 + y + x * 1000
            cost += (COST_MAP[input[y]![x]!] ?? 0) * factor
        }
    }
    return cost
}

export function part_1(input: string[]): number {
    const map = repairMap(input)
    return calculateMapCost(map)
}


export function part_2(input: string): number {
    return input.length
}