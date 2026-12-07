export const INPUT_SPLIT = "\n";

enum DirectionType {
    AT, FROM, BETWEEN
}

type Coordinate = [number, number]

interface Description {
    type: DirectionType
    target: string
    one?: string
    two?: string
    coordinates?: Coordinate
}

function parseDescription(input: string): Description | null {
    if (input.includes("is at")) {
        const [_, target, x_str, y_str] = /^([A-Z]+) is at ([+-]?\d+),([+-]?\d+)$/.exec(input) as unknown as [string, string, string, string]
        const x = parseInt(x_str), y = parseInt(y_str)
        return { type: DirectionType.AT, target, coordinates: [x, y] } as Description
    } else if (input.includes("is between")) {
        const [_, target, one, two] = /^([A-Z]+) is between ([A-Z]+) and ([A-Z]+)$/.exec(input) as unknown as [string, string, string, string, string]
        return { type: DirectionType.BETWEEN, target, one, two } as Description
    } else {
        const [_, target, x_str, y_str, one] = /^([A-Z]+) is ([+-]\d+),([+-]?\d+) from ([A-Z]+)$/.exec(input) as unknown as [string, string, string, string, string]
        const x = parseInt(x_str), y = parseInt(y_str)
        return { type: DirectionType.FROM, target, one, coordinates: [x, y] } as Description
    }
}

const pointCoordinates = new Map<string, Coordinate>()

function findPosition(name: string, descriptions: Map<string, Description>) {
    const description = descriptions.get(name)
    if(!description) {
        return null;
    }
    if(pointCoordinates.has(description.target)) {
        return pointCoordinates.get(description.target)!
    }
    if(description.type === DirectionType.AT) {
        pointCoordinates.set(description.target, description.coordinates!)
        return description.coordinates
    } else if(description.type === DirectionType.FROM) {
        const otherCoordinates = findPosition(description.one!, descriptions)
        if(!otherCoordinates) return null;
        const result = [0, 1].map((a) => otherCoordinates[a]! + description.coordinates![a]!) as [number, number]
        pointCoordinates.set(description.target!, result)
        return result
    } else if(description.type === DirectionType.BETWEEN) {
        const coordOne = findPosition(description.one!, descriptions)
        const coordTwo = findPosition(description.two!, descriptions)
        if(!coordOne || !coordTwo) return null;
        const result = [0, 1].map((a) => Math.min(coordOne[a]!, coordTwo[a]!) + Math.abs(coordOne[a]! - coordTwo[a]!) / 2) as [number, number]
        pointCoordinates.set(description.target!, result)
        return result
    }
    return null
}

export function part_1(input: string[]): string {
    const instructions = new Map<string, Description>(input.map(parseDescription).filter((desc): desc is Description => !!desc).map((desc) => [desc.target, desc]))
    const pos = findPosition("SHOVEL", instructions)
    if(!pos) throw new Error("Unable to determine SHOVEL position")
    return pos.join(",")
}


export function part_2(input: string[]): string {
    return `${input.length}`
}
