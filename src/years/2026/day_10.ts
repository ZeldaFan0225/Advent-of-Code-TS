export const INPUT_SPLIT = "\n\n";

// x y
type Coordinate = [number, number]

const deltas = [[-1, 0], [1, 0], [0, -1], [0, 1]] as Coordinate[]
function solveMaze(maze: string) {
    const rows = maze.split("\n")
    const robots: Coordinate[] = []
    rows[1]!.split("").forEach((c, i) => { if (c === "@") {robots.push([i, 1])} })
    let sum = 0

    for(const robot of robots) {
        const queue = [robot]
        let tile, char
        const previous = new Map<string, string | null>()
        previous.set(coordinateToString(robot), null)

        while(queue.length) {
            tile = queue.shift()!
            char = rows[tile[1]!]![tile[0]!]
            if(!char || char === "#") continue;
            if(char === "S") break;

            for(const delta of deltas) {
                const neighbor = [tile[0] + delta[0], tile[1] + delta[1]] as Coordinate
                if(previous.has(coordinateToString(neighbor))) continue;
                previous.set(coordinateToString(neighbor), coordinateToString(tile))
                queue.push(neighbor)
            }
        }

        if(char === "S") {
            // traverse back
            let length = 0
            for(let id: string | null = coordinateToString(tile!); id !== null; id = previous.get(id)!) {
                length++
            }
            sum += length - 1
        }
    }
    return sum;
}

function coordinateToString(coord: Coordinate) {
    return`${coord[0]},${coord[1]}` 
}

export function part_1(mazes: string[]): number {
    return mazes.map(m => solveMaze(m)).reduce((a, b) => a * b, 1)
}


export function part_2(input: string): number {
    return input.length
}
