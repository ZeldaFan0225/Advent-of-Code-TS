export const INPUT_SPLIT = "\n";

function parseMap(input: string[]) {
    const map = new Map<number, number[]>()
    for (const connection of input) {
        const [idstr, csv] = connection.split("-") as [string, string]
        const id = parseInt(idstr)
        const ids = csv.split(",").map(a => parseInt(a))
        if (map.has(id)) {
            map.get(id)!.push(...ids)
        } else {
            map.set(id, ids)
        }
        for (const other of ids) {
            if (map.has(other)) {
                map.get(other)!.push(id)
            } else {
                map.set(other, [id])
            }
        }
    }
    return map
}

function pathFromTo(from: number, to: number, map: Map<number, number[]>): number[] | null {
    if(!map.has(from)) return null;
    if(!map.has(to)) return null;
    const queue = [from]
    const distances = new Map<number, number[]>() // id => path
    distances.set(from, [from])
    while(queue.length) {
        const pos = queue.shift()!
        if(pos === to) {
            return distances.get(pos)!
        }
        const path = distances.get(pos)!
        for(const neighbor of map.get(pos)!) {
            if(distances.has(neighbor) && distances.get(neighbor)!.length <= path.length + 1) {
                continue;
            }
            distances.set(neighbor, [...path, neighbor])
            queue.push(neighbor)
        }
    }
    return null;
}

function convertToRelative(path: number[], map: Map<number, number[]>) {
    let turned: 0 | 1 = 0;
    const directions = [1, 0] as [number, number]
    for(let i = 2; i < path.length; i++) {
        for(const neighbor of map.get(path[i - 2]!)!) {
            if (neighbor === path[i-1]) continue;
            if(map.get(path[i]!)!.includes(neighbor)) {
                // shared neighbor so turn must have occurred
                turned = turned ? 0 : 1
            }
        }
        directions[turned] += 1
    }
    return directions
}


/*
    The map is square

    Since we can can determine corner pieces by 2 neighbors, and edge pieces by 3 neighbors,
    we can determine all ids on an edge. By taking the center of each edge, and finding the paths
    between the centers, we can find the center of the square. The center is the only point
    that is on all 4 paths between the edge centers.

    Number of paths to be found:
    4 corners, 6 paths between corners, 4 edge centers, 6 paths between edge centers

    The id that occurs in all connecting paths between edge centers aligned on one axis is the center of the square.
*/
export function part_1(input: string[]): number {
    const map: Map<number, number[]> = parseMap(input)

    const corners = [...map.entries()].filter(([id, neighbors]) => neighbors.length === 2).map(([id]) => id)
    const edgeCenters: number[] = []
    // determine paths from each corner to each other corner
    for(let i = 0; i < corners.length; i++) {
        for(let j = i + 1; j < corners.length; j++) {
            const path = pathFromTo(corners[i]!, corners[j]!, map)
            if(!path) {
                throw new Error(`Invalid map, no path from ${corners[i]} to ${corners[j]}`)
            }
            const directions = convertToRelative(path, map)
            if(!directions) {
                throw new Error(`Invalid map, no directions from ${corners[i]} to ${corners[j]}`)
            }
            if(directions[0] !== directions[1]) {
                // since it is a square only corners on the same edge have different x and y directions.
                edgeCenters.push(path[Math.floor(path.length / 2)]!)
            }
        }
    }

    let same: Set<number> | undefined = undefined;

    for(let i = 0; i < edgeCenters.length; i++) {
        for(let j = i + 1; j < edgeCenters.length; j++) {
            const path = pathFromTo(edgeCenters[i]!, edgeCenters[j]!, map)
            if(!path) {
                throw new Error(`Invalid map, no path from ${edgeCenters[i]} to ${edgeCenters[j]}`)
            }
            const directions = convertToRelative(path, map)
            if(!directions) {
                throw new Error(`Invalid map, no directions from ${edgeCenters[i]} to ${edgeCenters[j]}`)
            }
            if(!directions[0] || !directions[1]) {
                // if either direction is 0 then it's a straight vertical or horizontal line through the center
                if(same === undefined) {
                    same = new Set<number>(path)
                } else {
                    same = same.intersection(new Set<number>(path))
                }
            }
        }
    }

    return same?.values().next().value || 0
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
    const map: Map<number, number[]> = parseMap(input)

    const target = is_sample ? 7 : 2026

    const path1 = pathFromTo(1, target, map)!
    const path2 = pathFromTo(2, target, map)!
    const path3 = pathFromTo(3, target, map)!
    const dirs1 = convertToRelative(path1, map)
    const dirs2 = convertToRelative(path2, map)
    const dirs3 = convertToRelative(path3, map)

    const coordinates1 = (is_sample ? [11, 20] : [47, 30]) as [number, number]
    const coordinates2 = (is_sample ? [10, 22] : [29, 59]) as [number, number]
    const coordinates3 = (is_sample ? [12, 20] : [56, 35]) as [number, number]

    // find all coordinates that can be produced by any combination of adding, subtracting and swapping dirs onto the coordinates. the one position within the grid is the solution
    const possible1 = new Set<string>()
    for(let i = -1; i <= 1; i+=2) {
        for(let j = -1; j <= 1; j+=2) {
            possible1.add(`${coordinates1[0] + dirs1[0] * i},${coordinates1[1] + dirs1[1] * j}`)
            possible1.add(`${coordinates1[0] + dirs1[1] * i},${coordinates1[1] + dirs1[0] * j}`)
        }
    }
    const possible2 = new Set<string>()
    for(let i = -1; i <= 1; i+=2) {
        for(let j = -1; j <= 1; j+=2) {
            possible2.add(`${coordinates2[0] + dirs2[0] * i},${coordinates2[1] + dirs2[1] * j}`)
            possible2.add(`${coordinates2[0] + dirs2[1] * i},${coordinates2[1] + dirs2[0] * j}`)
        }
    }
    const possible3 = new Set<string>()
    for(let i = -1; i <= 1; i+=2) {
        for(let j = -1; j <= 1; j+=2) {
            possible3.add(`${coordinates3[0] + dirs3[0] * i},${coordinates3[1] + dirs3[1] * j}`)
            possible3.add(`${coordinates3[0] + dirs3[1] * i},${coordinates3[1] + dirs3[0] * j}`)
        }
    } 

    return possible1.intersection(possible2).intersection(possible3).values().next().value || ""
}