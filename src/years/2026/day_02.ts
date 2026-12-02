export const INPUT_SPLIT = "";
/*
    0 = r(ed)
    1 = o(range)
    2 = y(ellow)
    3 = g(reen)
    4 = b(lue)
    5 = v(iolet)
*/

function getStepNumber(step: string) {
    switch (step) {
        case "r": return 0;
        case "o": return 1;
        case "y": return 2;
        case "g": return 3;
        case "b": return 4;
        case "v": return 5;
        default: return 0;
    }
}

function moveRobot(steps: string[]): number {
    let pos = 0;
    let travel_distance = 0;
    const mod = 6;
    for (const step of steps) {
        const num = getStepNumber(step);
        let distance = num - pos;
        if (distance <= 0) distance += mod
        pos = (pos + distance) % mod
        travel_distance += distance;
    }
    return travel_distance
}

export const part_1 = moveRobot

export function part_2(input: string[]): number {
    const colorsCount = new Map<string, number>();
    for (const color of input) {
        const count = colorsCount.get(color) || 0;
        colorsCount.set(color, count + 1)
    }
    const shortenedMoves = [...colorsCount.keys()]
        .sort((a, b) => (getStepNumber(a) || 6) - (getStepNumber(b) || 6))
        .reverse()
    return moveRobot(shortenedMoves)
        + [...colorsCount.entries()]
            .reduce((a, b) => a + Math.max(b[1] - 1, 0) * 6, 0)
}
