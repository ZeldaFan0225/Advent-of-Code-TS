export const INPUT_SPLIT = "\n\n";

// x y
type Coordinate = [number, number];

const deltas = [[-1, 0], [1, 0], [0, -1], [0, 1]] as Coordinate[];

const deltasMap = Object.freeze({
    "U": [0, -1],
    "D": [0, 1],
    "L": [-1, 0],
    "R": [1, 0]
} as const);

function solveMaze(maze: string) {
    const rows = maze.split("\n");
    const robots: Coordinate[] = [];

    rows[1]!.split("").forEach((c, i) => {
        if (c === "@") robots.push([i, 1]);
    });

    let sum = 0;

    for (const robot of robots) {
        const queue = [robot];
        let tile, char;

        const distances = new Map<string, number>();
        distances.set(coordinateToString(robot), 0);

        while (queue.length) {
            tile = queue.shift()!;
            char = rows[tile[1]!]![tile[0]!];

            if (!char || char === "#") continue;
            if (char === "S") break;

            for (const delta of deltas) {
                const neighbor = [
                    tile[0] + delta[0],
                    tile[1] + delta[1]
                ] as Coordinate;

                if (distances.has(coordinateToString(neighbor))) continue;

                distances.set(
                    coordinateToString(neighbor),
                    distances.get(coordinateToString(tile))! + 1
                );

                queue.push(neighbor);
            }
        }

        if (char === "S") {
            sum += distances.get(coordinateToString(tile!))!;
        }
    }

    return sum;
}

function solveMazePart2(maze: string) {
    const rows = maze.split("\n");
    const robots: Coordinate[] = [];

    rows[1]!.split("").forEach((c, i) => {
        if (c === "@") robots.push([i, 1]);
    });

    type Direction = "U" | "D" | "L" | "R";
    type State = {
        positions: Coordinate[];
        key: string;
        distance: number;
        priority: number;
    };

    // Normalize positions because robots are interchangeable.
    const stateKey = (positions: Coordinate[]) =>
        positions
            .map(coordinateToString)
            .sort()
            .join("|");

    // Calculate shortest distance from every reachable tile to an S.
    const distances = new Map<string, number>();
    const distanceQueue: Coordinate[] = [];

    for (let y = 0; y < rows.length; y++) {
        for (let x = 0; x < rows[y]!.length; x++) {
            if (rows[y]![x] === "S") {
                const pos: Coordinate = [x, y];
                distances.set(coordinateToString(pos), 0);
                distanceQueue.push(pos);
            }
        }
    }

    let distanceHead = 0;

    while (distanceHead < distanceQueue.length) {
        const pos = distanceQueue[distanceHead++]!;
        const distance = distances.get(coordinateToString(pos))!;

        for (const delta of deltas) {
            const neighbor: Coordinate = [
                pos[0] + delta[0],
                pos[1] + delta[1]
            ];

            const char = rows[neighbor[1]]?.[neighbor[0]];
            if (!char || char === "#") continue;

            const key = coordinateToString(neighbor);
            if (distances.has(key)) continue;

            distances.set(key, distance + 1);
            distanceQueue.push(neighbor);
        }
    }

    // Every robot moves simultaneously.
    // The slowest robot determines the minimum remaining moves.
    const heuristic = (positions: Coordinate[]) => {
        let max = 0;

        for (const pos of positions) {
            const distance = distances.get(coordinateToString(pos));

            if (distance === undefined) return Infinity;
            max = Math.max(max, distance);
        }

        return max;
    };

    // Min-heap priority queue for A*.
    const queue: State[] = [];

    const push = (state: State) => {
        queue.push(state);

        let i = queue.length - 1;

        while (i > 0) {
            const parent = Math.floor((i - 1) / 2);

            if (queue[parent]!.priority <= state.priority) break;

            queue[i] = queue[parent]!;
            i = parent;
        }

        queue[i] = state;
    };

    const pop = (): State => {
        const result = queue[0]!;
        const last = queue.pop()!;

        if (queue.length === 0) return result;

        let i = 0;

        while (true) {
            const left = i * 2 + 1;
            const right = left + 1;

            if (left >= queue.length) break;

            let child = left;

            if (
                right < queue.length &&
                queue[right]!.priority < queue[left]!.priority
            ) {
                child = right;
            }

            if (queue[child]!.priority >= last.priority) break;

            queue[i] = queue[child]!;
            i = child;
        }

        queue[i] = last;
        return result;
    };

    const initialKey = stateKey(robots);
    const initialHeuristic = heuristic(robots);

    if (!Number.isFinite(initialHeuristic)) {
        throw new Error("Unable to find solution");
    }

    const previous = new Map<string, [string, Direction] | null>();
    const bestDistances = new Map<string, number>();

    previous.set(initialKey, null);
    bestDistances.set(initialKey, 0);

    push({
        positions: robots,
        key: initialKey,
        distance: 0,
        priority: initialHeuristic
    });

    while (queue.length) {
        const current = pop();

        const { positions, key, distance } = current;

        // Ignore outdated queue entries.
        if (distance !== bestDistances.get(key)) continue;

        const chars = positions.map(p => rows[p[1]]?.[p[0]]);

        if (chars.every(c => c === "S")) {
            const moves: string[] = [];

            for (
                let id: string | null = key;
                id !== null;
                id = previous.get(id)?.[0] ?? null
            ) {
                const entry = previous.get(id);
                if (entry) moves.push(entry[1]);
            }

            return moves.reverse();
        }

        for (const [direction, delta] of Object.entries(deltasMap)) {
            let moved = false;

            const neighbors = positions.map(p => {
                const pos: Coordinate = [
                    p[0] + delta[0],
                    p[1] + delta[1]
                ];

                const char = rows[pos[1]]?.[pos[0]];

                if (!char || char === "#") return p;

                moved = true;
                return pos;
            });

            if (!moved) continue;

            const nextKey = stateKey(neighbors);
            const nextDistance = distance + 1;

            if (
                nextDistance >=
                (bestDistances.get(nextKey) ?? Infinity)
            ) {
                continue;
            }

            const estimate = heuristic(neighbors);

            if (!Number.isFinite(estimate)) continue;

            bestDistances.set(nextKey, nextDistance);

            previous.set(nextKey, [
                key,
                direction as Direction
            ]);

            push({
                positions: neighbors,
                key: nextKey,
                distance: nextDistance,
                priority: nextDistance + estimate
            });
        }
    }

    throw new Error("Unable to find solution");
}

function coordinateToString(coord: Coordinate) {
    return `${coord[0]},${coord[1]}`;
}

export function part_1(mazes: string[]): number {
    return mazes
        .map(m => solveMaze(m))
        .reduce((a, b) => a * b, 1);
}

export function part_2(mazes: string[]): number {
    return mazes
        .map(m => solveMazePart2(m))
        .reduce((a, b) => a * b.length, 1);
}
