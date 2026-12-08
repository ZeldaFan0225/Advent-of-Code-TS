export const INPUT_SPLIT = undefined;

function getCharAt(seed: string, index: number): string {
    while(index >= seed.length) {
        let depth = 0;
        let targetIndex = 0;
        while(targetIndex + seed.length <= index) {
            targetIndex += (depth + 1);
            depth++;
        }
        if(depth === 0) {
            break;
        }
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