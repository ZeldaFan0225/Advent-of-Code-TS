export const INPUT_SPLIT = "\n";
export function part_1(input: string[]): number {
    const counts_sorted = [...processIdCounts(input).entries()].sort((a, b) => b[1] - a[1])
    return counts_sorted.slice(0, 3).reduce((prod, a) => prod * parseInt(a[0]), 1)
}


export function part_2(input: string[]): number {
    const counts_sorted = [...processIdCounts(input).entries()].sort((a, b) => b[1] - a[1])
    return counts_sorted.slice(counts_sorted.length - 3, counts_sorted.length).reduce((prod, a) => prod * parseInt(a[0]), 1)
}

function processIdCounts(ids: string[]): Map<string, number> {
    const counts = new Map<string, number>();
    for (const id of ids) {
        if(id === "") continue;
        const count = counts.get(id) || 0;
        counts.set(id, count + 1)
    }
    return counts;
}