import {init} from "z3-solver";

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

function namesIn(description: Description): string[] {
    return [description.target, description.one, description.two].filter((name): name is string => !!name)
}

// Every description reachable from `start` by following shared point names, in BFS order
function collectConnected(start: string, descriptions: Description[]): Description[] {
    const byName = new Map<string, Description[]>()
    for (const description of descriptions) {
        for (const name of namesIn(description)) {
            const list = byName.get(name)
            if (list) list.push(description)
            else byName.set(name, [description])
        }
    }

    const result: Description[] = []
    const seenDescriptions = new Set<Description>()
    const seenNames = new Set<string>([start])
    const queue: string[] = [start]

    while (queue.length) {
        const name = queue.shift()!
        for (const description of byName.get(name) ?? []) {
            if (seenDescriptions.has(description)) continue
            seenDescriptions.add(description)
            result.push(description)
            for (const other of namesIn(description)) {
                if (seenNames.has(other)) continue
                seenNames.add(other)
                queue.push(other)
            }
        }
    }

    return result
}

async function solve(goal: string, descriptions: Description[]): Promise<Coordinate> {
    const {Context} = await init()
    const {Solver, Real} = Context("default")

    const variables = new Map<string, ReturnType<typeof Real.const>>()
    const v = (name: string, axis: 0 | 1) => {
        const key = `${name}_${axis}`
        let variable = variables.get(key)
        if (!variable) {
            variable = Real.const(key)
            variables.set(key, variable)
        }
        return variable
    }

    // x and y never mix, but one solver with both axes is faster than two separate solves
    const solver = new Solver("QF_LRA")
    for (const description of descriptions) {
        for (const axis of [0, 1] as const) {
            const target = v(description.target, axis)
            if (description.type === DirectionType.AT) {
                solver.add(target.eq(description.coordinates![axis]))
            } else if (description.type === DirectionType.FROM) {
                solver.add(target.eq(v(description.one!, axis).add(description.coordinates![axis])))
            } else if (description.type === DirectionType.BETWEEN) {
                solver.add(target.mul(2).eq(v(description.one!, axis).add(v(description.two!, axis))))
            }
        }
    }

    if (await solver.check() !== "sat") throw new Error("No solution")
    const model = solver.model()
    // values come back as "13565", "13565.0" or "27131/2"
    const read = (axis: 0 | 1) => {
        const [numerator, denominator = "1"] = model.eval(v(goal, axis)).toString().split("/")
        return Number(numerator) / Number(denominator)
    }
    return [read(0), read(1)]
}

export async function part_2(input: string[]): Promise<string> {
    const descriptions = input.map(parseDescription).filter((desc): desc is Description => !!desc)
    const connected = collectConnected("X", descriptions)
    return (await solve("X", connected)).join(",")
}
