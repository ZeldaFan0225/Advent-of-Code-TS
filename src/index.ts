import {Command, InvalidArgumentError, Option} from "commander"
import {existsSync, mkdirSync, readFileSync, writeFileSync} from "fs";
import {join} from "path"
const program = new Command()

enum InputTypes {
    FULL_INPUT_DATA,
    SAMPLE_INPUT_DATA
}

/**
 * A day receives the raw input, or the input split by INPUT_SPLIT if the day exports one.
 * `is_sample` is true when the run uses the sample input (-s), false for the real input.
 */
type PartInput = string | string[]
type PartResult = number | bigint | string
type PartFunction = (input: PartInput, visualize?: boolean, is_sample?: boolean) => PartResult | Promise<PartResult>

interface DayFile {
    part_1: PartFunction
    part_2: PartFunction
    INPUT_SPLIT?: string | undefined
}

interface RunOptions {
    year: number
    part?: number
    sampleData: boolean
    logTime: boolean
    visualize: boolean
}

interface InitDayOptions {
    year: number
}

function parseInteger(value: string): number {
    const parsed = Number.parseInt(value, 10)
    if(Number.isNaN(parsed)) throw new InvalidArgumentError("Not a number.")
    return parsed
}

function parsePart(value: string): number {
    const parsed = parseInteger(value)
    if(parsed !== 1 && parsed !== 2) throw new InvalidArgumentError("Part must be 1 or 2.")
    return parsed
}

async function run_day(day: number, year: number, sample_data: InputTypes, log_time: boolean, part?: number, visualize = false): Promise<void> {
    const script_path = join(__dirname, "./years", year.toString(), `day_${day.toString().padStart(2, "0")}.js`),
        sample_input_path = join(__dirname, "../inputs", year.toString(), `day_${day.toString().padStart(2, "0")}_sample.txt`),
        full_input_path = join(__dirname, "../inputs", year.toString(), `day_${day.toString().padStart(2, "0")}.txt`)

    if(!existsSync(script_path))
        throw new Error("Day not found")

    if(sample_data === InputTypes.SAMPLE_INPUT_DATA && !existsSync(sample_input_path))
        throw new Error("Sample Input not found")

    if(sample_data === InputTypes.FULL_INPUT_DATA && !existsSync(full_input_path))
        throw new Error("Input not found")

    const {part_1, part_2, INPUT_SPLIT}: DayFile = require(script_path)

    const input = readFileSync(sample_data === InputTypes.SAMPLE_INPUT_DATA ? sample_input_path : full_input_path, "utf8").replaceAll("\r", "")

    if(!input.length)
        throw new Error("Input is empty")

    const is_sample = sample_data === InputTypes.SAMPLE_INPUT_DATA

    if(!part || part === 1) await executeAndLog(part_1, 1, INPUT_SPLIT !== undefined ? input.split(INPUT_SPLIT) : input, log_time, visualize, is_sample)
    if(!part || part === 2) await executeAndLog(part_2, 2, INPUT_SPLIT !== undefined ? input.split(INPUT_SPLIT) : input, log_time, visualize, is_sample)
    process.exit(0)
}

async function executeAndLog(part_func: PartFunction, part: number, input: PartInput, log_time: boolean, visualize = false, is_sample = false): Promise<void> {
    if(log_time) console.time(`Part ${part} Time taken`)
    const result = await part_func(input, visualize, is_sample)
    if(log_time) console.timeEnd(`Part ${part} Time taken`)
    console.log(`Part ${part} result: ${result}`)
}

program
    .name("AoC Days")
    .description("A collection of all of my solved AoC Days")
    .version("0.0.1")

program
    .command("run")
    .argument("<day>", "The day to run", parseInteger)
    .addOption(new Option("-y, --year <year>", 'The year to run').argParser(parseInteger).default(new Date().getFullYear()))
    .addOption(new Option("-p, --part <part>", 'The part to run').argParser(parsePart))
    .addOption(new Option("-s, --sample-data", 'Whether to use sample data').default(false))
    .addOption(new Option("-t, --log-time", 'Whether to log time').default(true))
    .addOption(new Option("-v, --visualize", 'Whether to visualize the result (if available)').default(false))
    .action(async (day: number, {year, sampleData, logTime, part, visualize}: RunOptions) => {
        return await run_day(day, year, sampleData ? InputTypes.SAMPLE_INPUT_DATA : InputTypes.FULL_INPUT_DATA, logTime, part, visualize)
    })

program
    .command("init_day")
    .argument("<day>", "The day to init", parseInteger)
    .addOption(new Option("-y, --year <year>", 'The year to run').argParser(parseInteger).default(new Date().getFullYear()))
    .action((day: number, {year}: InitDayOptions) => {
        if(!existsSync(join(__dirname, "../src/years", year.toString()))) {
            mkdirSync(join(__dirname, "../src/years", year.toString()))
        }
        if(!existsSync(join(__dirname, "../inputs", year.toString()))) {
            mkdirSync(join(__dirname, "../inputs", year.toString()))
        }
        const script_path = join(__dirname, "../src/years", year.toString(), `day_${day.toString().padStart(2, "0")}.ts`),
            sample_input_path = join(__dirname, "../inputs", year.toString(), `day_${day.toString().padStart(2, "0")}_sample.txt`),
            full_input_path = join(__dirname, "../inputs", year.toString(), `day_${day.toString().padStart(2, "0")}.txt`);
        writeFileSync(script_path, "export const INPUT_SPLIT = undefined;\nexport function part_1(input: string): number {\n    return input.length\n}\n\n\nexport function part_2(input: string): number {\n    return input.length\n}")
        writeFileSync(sample_input_path, "")
        writeFileSync(full_input_path, "")

        console.log("Files created")
    })

program.parse();