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

export function part_2(input: string[]): number {
    return input.length
}