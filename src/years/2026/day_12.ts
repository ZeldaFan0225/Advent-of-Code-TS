export const INPUT_SPLIT = "\n\n\n";

const roomregex = /^Room "([a-zA-Z0-9])":\n\n([a-zA-Z0-9\n]+?)\n\n([.#\n]+?)$/

function parseRoomDefinitions(input: string[]): Map<string, [string[], Map<string, number>]> {
    const roomDefinitions = new Map<string, [string[], Map<string, number>]>()
    for(const room of input) {
        const match = roomregex.exec(room)
        if(!match) throw new Error("Invalid room definition")
        const [_, char, recursive, rawMaze] = match as unknown as [string, string, string, string]
        const distances = new Map<string, number>()

        const maze = rawMaze.split("\n")
        const entires = {
            "U": [Math.floor(maze[0]!.length / 2), 0],
            "D": [Math.floor(maze[0]!.length / 2), maze.length - 1],
            "L": [0, Math.floor(maze.length / 2)],
            "R": [maze[0]!.length - 1, Math.floor(maze.length / 2)]
        }
        for(const [startPoints, positions] of Object.entries(entires)) {
            // find all path to all other points in the maze from the start point
            const queue: [number, number, number][] = [[positions[0]!, positions[1]!, 1]]
            const visited = new Set<string>()
            while(queue.length > 0) {
                const [x, y, dist] = queue.shift()!
                if(visited.has(`${x},${y}`)) continue;
                visited.add(`${x},${y}`)
                if(x < 0 || x >= maze[0]!.length || y < 0 || y >= maze.length) continue;
                const char = maze[y]![x]!
                if(char === "#") continue;
                const destination = Object.entries(entires).find(([, [entryX, entryY]]) =>
                    x === entryX && y === entryY
                )
                if(destination && destination[0] !== startPoints) {
                    const distanceKey = [startPoints, destination[0]].sort().join("")
                    distances.set(distanceKey, dist)
                }
                queue.push([x + 1, y, dist + 1])
                queue.push([x - 1, y, dist + 1])
                queue.push([x, y + 1, dist + 1])
                queue.push([x, y - 1, dist + 1])
            }
        }
        roomDefinitions.set(char, [recursive.split("\n"), distances])
    }
    return roomDefinitions
}

const opposite = {U: "D", D: "U", L: "R", R: "L"} as const
type Side = keyof typeof opposite

// One recursive expansion: computes every room's side-to-side distances as a layout of
// tiles, using the previous level's side-to-side distances as the cost of crossing a tile.
// Inside the layout you can move in all four directions. Only at the layout's border is
// entering from the right and leaving to the left not allowed.
// This assumes an expanded room still connects only through the middle tile of each side,
// so it acts like a mundane room again. Any other connected opening throws an error.
function expandLevel(
    layouts: Map<string, string[]>,
    tileDistances: Map<string, Map<string, number>>
): Map<string, Map<string, number>> {
    const nextLevel = new Map<string, Map<string, number>>()
    for(const [char, recursiveMaze] of layouts) {
        const roomDistances = new Map<string, number>()
        const height = recursiveMaze.length
        const width = recursiveMaze[0]!.length
        const midX = Math.floor(width / 2)
        const midY = Math.floor(height / 2)
        const entries: [number, number, Side][] = []
        for(let x = 0; x < width; x++) {
            entries.push([x, 0, "U"], [x, height - 1, "D"])
        }
        for(let y = 0; y < height; y++) entries.push([0, y, "L"])

        for(const [entryX, entryY, entrySide] of entries) {
            const queue: [number, number, Side, number][] = [[entryX, entryY, entrySide, 0]]
            const best = new Map<string, number>()
            while(queue.length > 0) {
                queue.sort((a, b) => a[3] - b[3])
                const [x, y, fromSide, total] = queue.shift()!
                const stateKey = `${x},${y},${fromSide}`
                if(total >= (best.get(stateKey) ?? Infinity)) continue
                best.set(stateKey, total)

                const tile = recursiveMaze[y]![x]!
                const distances = tileDistances.get(tile)
                if(!distances) throw new Error(`Unknown room "${tile}" in layout of "${char}"`)
                for(const toSide of ["U", "D", "L", "R"] as const) {
                    if(toSide === fromSide) continue
                    const tileCost = distances.get([fromSide, toSide].sort().join(""))
                    if(tileCost === undefined) continue
                    const nextTotal = total + tileCost

                    const nextX = x + (toSide === "R" ? 1 : toSide === "L" ? -1 : 0)
                    const nextY = y + (toSide === "D" ? 1 : toSide === "U" ? -1 : 0)
                    const leavesLayout = nextX < 0 || nextX >= width || nextY < 0 || nextY >= height
                    if(leavesLayout) {
                        if(toSide === "L") continue
                        const isMiddle = (side: Side, px: number, py: number) =>
                            side === "U" || side === "D" ? px === midX : py === midY
                        if(!isMiddle(entrySide, entryX, entryY) || !isMiddle(toSide, x, y)) {
                            throw new Error(`Room "${char}" connects through a non-middle opening: ${entrySide}${entryX},${entryY} -> ${toSide}${x},${y}`)
                        }
                        const key = [entrySide, toSide].sort().join("")
                        roomDistances.set(key, Math.min(roomDistances.get(key) ?? Infinity, nextTotal))
                        continue
                    }

                    const nextSide = opposite[toSide]
                    if(nextTotal < (best.get(`${nextX},${nextY},${nextSide}`) ?? Infinity)) {
                        queue.push([nextX, nextY, nextSide, nextTotal])
                    }
                }
            }
        }
        nextLevel.set(char, roomDistances)
    }
    return nextLevel
}


export function part_1(input: string[]): number {
    const roomDefinitions = parseRoomDefinitions(input)
    const layouts = new Map([...roomDefinitions].map(([char, [layout]]) => [char, layout]))
    // Level 0 is every room deployed in mundane mode
    let distances = new Map([...roomDefinitions].map(([char, [, mundane]]) => [char, mundane]))
    // The first pass deploys the workshop's own layout ("zero expansions"), and then come
    // the eight recursive expansions
    for(let level = 0; level < 1 + 8; level++) {
        distances = expandLevel(layouts, distances)
    }
    const cells = distances.get("T")?.get("LR")
    if(cells === undefined) throw new Error("No path from left to right through the workshop")
    // Distances count cells on the path, both ends included. Steps are one less.
    return cells - 1
}


export function part_2(input: string): number {
    return input.length
}