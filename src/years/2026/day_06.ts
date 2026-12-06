export const INPUT_SPLIT = "\n";

type Graph = Map<number, number[]>
type Coordinate = [number, number]

function parseMap(input: string[]): Graph {
    const map: Graph = new Map()
    const connect = (a: number, b: number) => {
        const neighbors = map.get(a)
        if(neighbors) neighbors.push(b)
        else map.set(a, [b])
    }
    for(const connection of input) {
        const [idstr, csv] = connection.split("-") as [string, string]
        const id = parseInt(idstr)
        for(const other of csv.split(",").map(a => parseInt(a))) {
            connect(id, other)
            connect(other, id)
        }
    }
    return map
}

/** Shortest path from `from` to `to` (both included), found with a BFS. */
function pathFromTo(from: number, to: number, map: Graph): number[] {
    if(!map.has(from) || !map.has(to)) throw new Error(`Invalid map, ${from} or ${to} does not exist`)
    const previous = new Map<number, number | null>([[from, null]])
    const queue = [from]
    for(let head = 0; head < queue.length; head++) {
        const pos = queue[head]!
        if(pos === to) {
            const path: number[] = []
            for(let id: number | null = to; id !== null; id = previous.get(id)!) path.push(id)
            return path.reverse()
        }
        for(const neighbor of map.get(pos)!) {
            // in a BFS the first visit is always the shortest one
            if(previous.has(neighbor)) continue
            previous.set(neighbor, pos)
            queue.push(neighbor)
        }
    }
    throw new Error(`Invalid map, no path from ${from} to ${to}`)
}

/** Splits a shortest path on the grid into the number of steps taken along each axis. */
function convertToRelative(path: number[], map: Graph): Coordinate {
    if(path.length < 2) return [0, 0]
    let turned: 0 | 1 = 0
    const directions: Coordinate = [1, 0]
    for(let i = 2; i < path.length; i++) {
        const before = path[i - 2]!, corner = path[i - 1]!, after = path[i]!
        // before and after share a neighbor other than corner, so they are diagonal and a turn must have occurred
        if(map.get(before)!.some(n => n !== corner && map.get(after)!.includes(n))) {
            turned = turned ? 0 : 1
        }
        directions[turned] += 1
    }
    return directions
}

/** Calls `fn` for every unordered pair of items. */
function forEachPair<T>(items: T[], fn: (a: T, b: T) => void) {
    for(let i = 0; i < items.length; i++) {
        for(let j = i + 1; j < items.length; j++) fn(items[i]!, items[j]!)
    }
}


/*
    The map is square

    Since we can determine corner pieces by 2 neighbors, and edge pieces by 3 neighbors,
    we can determine all ids on an edge. By taking the center of each edge, and finding the paths
    between the centers, we can find the center of the square. The center is the only point
    that is on all 4 paths between the edge centers.

    Number of paths to be found:
    4 corners, 6 paths between corners, 4 edge centers, 6 paths between edge centers

    The id that occurs in all connecting paths between edge centers aligned on one axis is the center of the square.
*/
export function part_1(input: string[]): number {
    const map = parseMap(input)

    const corners = [...map.entries()].filter(([, neighbors]) => neighbors.length === 2).map(([id]) => id)
    if(corners.length !== 4) throw new Error(`Invalid map, expected 4 corners but found ${corners.length}`)

    const edgeCenters: number[] = []
    forEachPair(corners, (a, b) => {
        const path = pathFromTo(a, b, map)
        const [dx, dy] = convertToRelative(path, map)
        // since it is a square only corners on the same edge have different x and y directions.
        if(dx !== dy) edgeCenters.push(path[Math.floor(path.length / 2)]!)
    })

    let same: Set<number> | undefined
    forEachPair(edgeCenters, (a, b) => {
        const path = pathFromTo(a, b, map)
        const [dx, dy] = convertToRelative(path, map)
        // if either direction is 0 then it's a straight vertical or horizontal line through the center
        if(dx && dy) return
        same = same ? same.intersection(new Set(path)) : new Set(path)
    })

    // only a square with an odd side length has a single center
    if(same?.size !== 1) throw new Error(`Expected exactly one center, found ${same?.size ?? 0}`)
    return same.values().next().value!
}

/** All positions that are `[a, b]` steps away from `[x, y]`, for every sign and either axis order. */
function candidates([x, y]: Coordinate, [a, b]: Coordinate): Set<string> {
    const result = new Set<string>()
    for(const i of [-1, 1]) {
        for(const j of [-1, 1]) {
            result.add(`${x + a * i},${y + b * j}`)
            result.add(`${x + b * i},${y + a * j}`)
        }
    }
    return result
}

/*
    The ids 1, 2 and 3 have known coordinates, and we want the coordinates of the target id.

    The map only tells us which ids are adjacent, not which direction they are in. A shortest path
    between two ids still tells us how far apart they are on each axis: on a grid, the path
    a -> b -> c turns at b exactly when a and c are diagonal, which means they share a neighbor
    other than b. Every turn switches the axis, so counting the steps between turns gives
    the split (dx, dy) of the path.

    We don't know which way the map is rotated or mirrored, so we don't know the signs of dx and dy,
    or which of them is x and which is y. Each known id therefore gives up to 8 candidate positions:
    (x ± dx, y ± dy) and (x ± dy, y ± dx).

    Only one position is a candidate for all three known ids, and that is the target's coordinate.

    Number of paths to be found: 3 (one from each known id to the target)
*/
export function part_2(input: string[], _visualize?: boolean, is_sample?: boolean): string {
    const map = parseMap(input)

    const target = is_sample ? 7 : 2026
    const known: [number, Coordinate][] = is_sample
        ? [[1, [11, 20]], [2, [10, 22]], [3, [12, 20]]]
        : [[1, [47, 30]], [2, [29, 59]], [3, [56, 35]]]

    const possible = known
        .map(([id, coordinate]) => candidates(coordinate, convertToRelative(pathFromTo(id, target, map), map)))
        .reduce((a, b) => a.intersection(b))

    if(possible.size !== 1) throw new Error(`Expected exactly one position, found ${possible.size}`)
    return possible.values().next().value!
}
