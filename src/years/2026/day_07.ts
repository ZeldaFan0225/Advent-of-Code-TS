export const INPUT_SPLIT = "\n";

enum DirectionType {
    AT, FROM, BETWEEN
}

type Coordinate = [number, number]

interface Description {
    type: DirectionType
    one: string
    two?: string
    three?: string
    coordinates?: Coordinate
}

function parseDescription(input: string): Description | null {
    if (input.includes("is at")) {
        const [_, one, x_str, y_str] = /^([A-Z]+) is at (-?\d+),(-?\d+)$/.exec(input) as unknown as [string, string, string, string]
        const x = parseInt(x_str), y = parseInt(y_str)
        return { type: DirectionType.AT, one, coordinates: [x, y] } as Description
    } else if (input.includes("is between")) {
        const [_, one, two, three] = /^([A-Z]+) is between ([A-Z]+) and ([A-Z]+)$/.exec(input) as unknown as [string, string, string, string, string]
        return { type: DirectionType.BETWEEN, one, two, three } as Description
    } else {
        const [_, one, x, y, two] = /^([A-Z]+) is (-?\d+),(-?\d+) from ([A-Z]+)$/.exec(input) as unknown as [string, string, string, string, string]
        return { type: DirectionType.FROM, one, two, coordinates: [parseInt(x), parseInt(y)] } as Description
    }
    return null;
}

export function part_1(input: string[]): number {
    const instructions = new Map<string, Description | null>(input.map(parseDescription).filter((desc): desc is Description => !!desc).map((desc) => [desc.one, desc]))
    console.log(instructions.size, input.length)
    return input.length
}


export function part_2(input: string): number {
    return input.length
}