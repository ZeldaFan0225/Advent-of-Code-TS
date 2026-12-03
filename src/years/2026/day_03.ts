export const INPUT_SPLIT = "\n";

export function part_1(input: string[]): number {
    let count = 0;
    const trees = new Map<number, number[]>()
    for(let y = 0; y < input.length; y++) {
        for(let x = 0; x < input[y]!.length; x++) {
            if(input[y]![x] === "#") {
                trees.set(x, [...(trees.get(x) || []), y])
                count += countSquaresAtBottomRight(trees, x, y)
            }
        }
    }
    return count;
}

function countSquaresAtBottomRight(map: Map<number, number[]>, x_pos: number, y_pos: number) {
    let count = 0;
    for(let x = x_pos-1, y = y_pos-1; x >= 0 && y >= 0; (() => {x--; y--})()) {
        const column = map.get(x)
        if(!column) continue;
        if(!column.includes(y) || !column.includes(y_pos)) continue;
        if(!map.get(x_pos)?.includes(y)) continue;
        count++;
    }
    return count;
}


export function part_2(input: string[6]): number {
    return input.length
}