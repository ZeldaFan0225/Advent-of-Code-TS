export const INPUT_SPLIT = "\n";

function repairMapPart1(input: string[]): string[] {
    // loop over the circumfrence of the map
    let count = 1;
    while (count > 0) {
        count = 0;
        for (let y = 0; y < input.length; y++) {
            for (let x = 0; x < input[y]!.length; x++) {
                const char = input[y]![x]!
                const traces = getCandidates(y, x, input)
                if (traces.length === 1 && char !== traces[0]!) {
                    input[y] = input[y]!.substring(0, x) + traces[0]! + input[y]!.substring(x + 1)
                    count++;
                }
            }
        }
    }
    return input
}

const TRACE_CHARS = ["F", "7", "L", "J", "-", "|"]
// which sides each trace connects to, in the order [up, right, down, left]
const SIDES: Record<string, [boolean, boolean, boolean, boolean]> = {
    "F": [false, true, true, false],
    "7": [false, false, true, true],
    "L": [true, true, false, false],
    "J": [true, false, false, true],
    "-": [false, true, false, true],
    "|": [true, false, true, false],
}
// [dy, dx] for up, right, down, left (same order as SIDES)
const DIRECTIONS = [[-1, 0], [0, 1], [1, 0], [0, -1]] as const

/**
 * Every shape that could be at (y, x), judged only by the tiles that are already known.
 * - length 1: certain (known tiles, including "#", return themselves)
 * - length > 1: still open
 * - length 0: contradiction (useful as a dead end when backtracking)
 */
function getCandidates(y: number, x: number, map: ArrayLike<string>[]): string[] {
    const char = map[y]![x]!
    if (char !== ".") return [char]

    return TRACE_CHARS.filter(trace => DIRECTIONS.every(([dy, dx], side) => {
        const neighbour = map[y + dy]?.[x + dx]
        const usesSide = SIDES[trace]![side]
        // off the board or an obstruction: can't connect there
        if (neighbour === undefined || neighbour === "#") return !usesSide
        // unknown neighbour: anything goes on this side
        if (neighbour === ".") return true
        // known neighbour: connect here exactly when it connects back
        const neighbourConnectsBack = SIDES[neighbour]![(side + 2) % 4]
        return usesSide === neighbourConnectsBack
    }))
}

const COST_MAP: Record<string, number> = {
    "F": 5,
    "7": 7,
    "L": 11,
    "J": 13,
    "-": 3,
    "|": 2
}
function calculateMapCost(input: ArrayLike<string>[]): number {
    let cost = 0;
    for (let y = 0; y < input.length; y++) {
        for (let x = 0; x < input[y]!.length; x++) {
            let factor = 1 + y + x * 1000
            cost += (COST_MAP[input[y]![x]!] ?? 0) * factor
        }
    }
    return cost
}

export function part_1(input: string[]): number {
    const map = repairMapPart1(input)
    return calculateMapCost(map)
}

type Grid = string[][]
type Pos = [number, number]

function neighbours(y: number, x: number): Pos[] {
    return DIRECTIONS.map(([dy, dx]) => [y + dy, x + dx] as Pos)
}

/**
 * Walk the path starting at (y, x). Returns false if that path is a closed loop
 * that doesn't contain every trace on the board (or is broken), true otherwise.
 */
function loopIsAllowed(grid: Grid, y: number, x: number, totalTraces: number): boolean {
    let cy = y, cx = x
    let side = SIDES[grid[y]![x]!]!.indexOf(true)
    for (let length = 1; ; length++) {
        const [dy, dx] = DIRECTIONS[side]!
        cy += dy; cx += dx
        if (cy === y && cx === x) return length === totalTraces
        const char = grid[cy]?.[cx]
        if (char === ".") return true // path still open
        const sides = char === undefined ? undefined : SIDES[char]
        const cameFrom = (side + 2) % 4
        if (!sides || !sides[cameFrom]) return false // doesn't connect back
        side = sides.findIndex((uses, i) => uses && i !== cameFrom)
    }
}

/**
 * Fix every tile that only has one candidate left, starting from the given positions.
 * Everything that gets set is recorded in trail so it can be undone.
 */
function propagate(grid: Grid, stack: Pos[], trail: Pos[], totalTraces: number): boolean {
    while (stack.length) {
        const [y, x] = stack.pop()!
        if (grid[y]?.[x] !== ".") continue
        const candidates = getCandidates(y, x, grid)
        if (candidates.length === 0) return false
        if (candidates.length > 1) continue
        grid[y]![x] = candidates[0]!
        trail.push([y, x])
        if (!loopIsAllowed(grid, y, x, totalTraces)) return false
        stack.push(...neighbours(y, x))
    }
    return true
}

function search(grid: Grid, totalTraces: number): boolean {
    // backtracking checkpoint: the open tile with the fewest candidates
    let best: { y: number, x: number, candidates: string[] } | undefined
    for (let y = 0; y < grid.length; y++) {
        for (let x = 0; x < grid[y]!.length; x++) {
            if (grid[y]![x] !== ".") continue
            const candidates = getCandidates(y, x, grid)
            if (candidates.length === 0) return false
            if (!best || candidates.length < best.candidates.length) best = { y, x, candidates }
        }
    }
    if (!best) return true // nothing left open, and every closed loop was checked when it closed

    for (const candidate of best.candidates) {
        const trail: Pos[] = [[best.y, best.x]]
        grid[best.y]![best.x] = candidate
        if (
            loopIsAllowed(grid, best.y, best.x, totalTraces) &&
            propagate(grid, neighbours(best.y, best.x), trail, totalTraces) &&
            search(grid, totalTraces)
        ) return true
        for (const [y, x] of trail) grid[y]![x] = "."
    }
    return false
}

export function part_2(input: string[]): number {
    const grid: Grid = input.filter(line => line.length).map(line => [...line])
    const totalTraces = grid.flat().filter(char => char !== "#").length

    const everything: Pos[] = grid.flatMap((row, y) => row.map((_, x) => [y, x] as Pos))
    if (!propagate(grid, everything, [], totalTraces) || !search(grid, totalTraces)) {
        throw new Error("No single loop found")
    }
    return calculateMapCost(grid)
}
