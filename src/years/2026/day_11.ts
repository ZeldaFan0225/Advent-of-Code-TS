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

function max(...ints: bigint[]): bigint {
    return ints.reduce((a, b) => a > b ? a : b);
}

function min(...ints: bigint[]): bigint {
    return ints.reduce((a, b) => a < b ? a : b);
}

// cuts a [start, count] range down to [from, toExclusive), returns undefined if nothing is left
function clampRange(range: [bigint, bigint], from?: bigint, toExclusive?: bigint): [bigint, bigint] | undefined {
    const start = from !== undefined ? max(range[0], from) : range[0];
    const end = toExclusive !== undefined ? min(range[0] + range[1], toExclusive) : range[0] + range[1];
    return end > start ? [start, end - start] : undefined;
}

function reverseInstructions(results: [bigint, bigint][], instr: string): [bigint, bigint][] {
    const [_, left, op, right, comp, value] = /^acc = (acc|-?\d{1,}) (\+|-) (acc|-?\d{1,})(?: if acc (<|>) (-?\d{1,}))?$/.exec(instr) as unknown as [string, string, string, string, string | undefined, string | undefined];
    const newResults: [bigint, bigint][] = []
    const push = (range: [bigint, bigint] | undefined) => { if(range) newResults.push(range) }
    for(const result of results) {
        // check if the result could have skipped this instruction (the part of the range where the condition is false)
        if(comp && value) {
            if(comp === "<") {
                push(clampRange(result, BigInt(value), undefined));
            } else if(comp === ">") {
                push(clampRange(result, undefined, BigInt(value) + 1n));
            }
        }

        // reverse the whole range, both supported operations are bijective so a range maps to a range
        let reverseCalculated: [bigint, bigint];
        if(left === "acc" && right !== "acc") {
            reverseCalculated = [result[0] - (op === "+" ? 1n : -1n) * BigInt(right), result[1]];
        } else if(right === "acc" && left !== "acc") {
            if(op === "+") {
                reverseCalculated = [result[0] - BigInt(left), result[1]];
            } else {
                // acc = N - acc flips the range
                reverseCalculated = [BigInt(left) - (result[0] + result[1] - 1n), result[1]];
            }
        } else {
            throw new Error(`Unsupported instruction for range reversal: ${instr}`);
        }

        // only keep the part of the reversed range where the condition is true
        if(comp && value) {
            if(comp === "<") {
                push(clampRange(reverseCalculated, undefined, BigInt(value)));
            } else if(comp === ">") {
                push(clampRange(reverseCalculated, BigInt(value) + 1n, undefined));
            }
        } else {
            push(reverseCalculated);
        }
    }
    return newResults;
}

// merges overlapping/touching ranges so the number of ranges doesn't explode
function mergeRanges(ranges: [bigint, bigint][]): [bigint, bigint][] {
    ranges.sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);
    const merged: [bigint, bigint][] = [];
    for(const range of ranges) {
        const last = merged[merged.length - 1];
        if(last && range[0] <= last[0] + last[1]) {
            last[1] = max(last[0] + last[1], range[0] + range[1]) - last[0];
        } else {
            merged.push([range[0], range[1]]);
        }
    }
    return merged;
}

export function part_2(input: string[]): bigint {
    let results: [bigint, bigint][] = [[2026n, 1n]]; // [value, count]
    for(const instr of input.reverse()) {
        results = mergeRanges(reverseInstructions(results, instr));
    }
    return results.reduce((sum, range) => sum + range[1], 0n);
}
