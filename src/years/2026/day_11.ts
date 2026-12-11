export const INPUT_SPLIT = "\n";

function executeInstruction(acc: bigint, instr: string): bigint {
    const [_, left, op, right, comp, value] = /^acc = (acc|-?\d{1,}) (\+|-) (acc|-?\d{1,})(?: if acc (<|>) (-?\d{1,}))?$/.exec(instr) as unknown as [string, string, string, string, string | undefined, string | undefined];
    if(comp && value) {
        if(comp === "<") {
            if(acc >= BigInt(value)) {
                return acc;
            }
        } else if(comp === ">") {
            if(acc <= BigInt(value)) {
                return acc;
            }
        }
    }
    acc = (left === "acc" ? acc : BigInt(left)) + (op === "+" ? 1n : -1n) * (right === "acc" ? acc : BigInt(right));
    return acc;
}

export function part_1(input: string[]): string {
    let acc = 2026n;
    for(const instr of input) {
        acc = executeInstruction(acc, instr);
    }
    return acc.toString();
}

function reverseInstructions(results: bigint[], instr: string): bigint[] {
    const [_, left, op, right, comp, value] = /^acc = (acc|-?\d{1,}) (\+|-) (acc|-?\d{1,})(?: if acc (<|>) (-?\d{1,}))?$/.exec(instr) as unknown as [string, string, string, string, string | undefined, string | undefined];
    const newResults = []
    for(const result of results) {
        // check if the result could have skipped this instruction
        if(comp && value) {
            if(comp === "<") {
                if(result >= BigInt(value)) {
                    newResults.push(result);
                }
            } else if(comp === ">") {
                if(result <= BigInt(value)) {
                    newResults.push(result);
                }
            }
        }
        let reverseCalculated: bigint | undefined = undefined;
        if(left === "acc" && right === "acc") {
            reverseCalculated = result / 2n;
        } else if(left === "acc") {
            reverseCalculated = (result - (op === "+" ? 1n : -1n) * BigInt(right));
        } else if(right === "acc") {
            reverseCalculated = (result - BigInt(left)) * (op === "+" ? 1n : -1n);
        } else {
            reverseCalculated = (result - (op === "+" ? 1n : -1n) * (BigInt(left) + BigInt(right)));
        }
        if(comp && value) {
            if(comp === "<") {
                if(reverseCalculated < BigInt(value)) {
                    newResults.push(reverseCalculated);
                }
            } else if(comp === ">") {
                if(reverseCalculated > BigInt(value)) {
                    newResults.push(reverseCalculated);
                }
            }
        } else {
            newResults.push(reverseCalculated);
        }
    }
    return newResults;
}

export function part_2(input: string[]): number {
    let results = [2026n];
    for(const instr of input.reverse()) {
        results = reverseInstructions(results, instr);
    }
    return results.length
}