export const INPUT_SPLIT = undefined;

function getCharAt(seed: string, index: number): string {
    while(index >= seed.length) {
        // smallest depth with depth * (depth + 1) / 2 > index - seed.length, in closed form
        const x = index - seed.length;
        let depth = Math.floor((Math.sqrt(8 * x + 1) - 1) / 2) + 1;
        while(depth * (depth - 1) / 2 > x) depth--; // guard against float rounding
        while(depth * (depth + 1) / 2 <= x) depth++;
        const targetIndex = depth * (depth + 1) / 2;
        const end = targetIndex + seed.length - 1
        index = (end - index) + depth - 1
    }

    return seed[index]!
}

function determinePassword(input: string, offset: number = 0): string {
    const [_, seed, pos_str, len_str] = /^Seed: ([a-z]+)\nPassword start: (\d+)\nPassword length: (\d+)$/.exec(input) as unknown as [string, string, string, string];
    const start = parseInt(pos_str) + offset
    const length = parseInt(len_str)
    const password = Array.from({length}, (_, i) => getCharAt(seed, start - 1 + i)).join("")
    return password
}

export function part_1(input: string): string {
    return determinePassword(input)
}

export function part_2(input: string): string {
    return determinePassword(input, 100000000000000)
}