/*
IDEE: DFS auf jeden punkt im grid so dass in alle richtungen dieselbe länge bis zu einer kante berechnet wird
*/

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

function testCoordinate(id: number, map: Map<number, number[]>) {
    if(!map.has(id)) return false;
    const queue = [id]
    const distances = new Map<number, number>() // id => distance
    const edges = new Set<number>()
    distances.set(id, 0)
    while(queue.length) {
        const pos = queue.shift()!
        const distance = distances.get(pos)!
        if (map.get(pos)!.length < 4) {
            // position is a corner OR edge
            edges.add(pos)
            continue;
        }
        for(const neighbor of map.get(pos)!) {
            if(distances.has(neighbor) && distances.get(neighbor)! <= distance + 1) {
                continue;
            }
            distances.set(neighbor, distance + 1)
            queue.unshift(neighbor)
        }
    }
    let min = Infinity;
    for(const edge of edges) {
        if((distances.get(edge) || Infinity) < min) {
            min = distances.get(edge)!
        }
    }
    let count = 0;
    for(const edge of edges) {
        if(distances.get(edge)! === min) {
            count++;
        }
    }
    // all 4 edges are at the same distance
    return count === 4;
}

export function part_1(input: string[]): number {
    const map: Map<number, number[]> = parseMap(input)

    let found = undefined
    for(const id of map.keys()) {
        if(testCoordinate(id, map)) {
            found = id;
            break;
        }
    }

    if(!found) throw new Error("Grid is not square")

    return found!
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

export function part_2(input: string[]): string {
    const map: Map<number, number[]> = parseMap(input)

    const target = input.length < 100 ? 7 : 2026

    const path1 = pathFromTo(1, target, map)!
    const path2 = pathFromTo(2, target, map)!
    const path3 = pathFromTo(3, target, map)!
    const dirs1 = convertToRelative(path1, map)
    const dirs2 = convertToRelative(path2, map)
    const dirs3 = convertToRelative(path3, map)

    const coordinates1 = (input.length < 100 ? [11, 20] : [47, 30]) as [number, number]
    const coordinates2 = (input.length < 100 ? [10, 22] : [29, 59]) as [number, number]
    const coordinates3 = (input.length < 100 ? [12, 20] : [56, 35]) as [number, number]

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