import { Logger, LogLevel, type LogData } from "./logger.js";
import { ConsoleLogger } from "./console.js";
import { styleText, type InspectColor } from "node:util";
import { inspect } from "node:util";

function formatValue(value: unknown): string {
	if (typeof value === "string") return value;

	return inspect(value, {
		colors: false,
		compact: true,
		breakLength: Infinity,
		depth: 4,
	});
}

const formatter = new Intl.DateTimeFormat("en-US", {
	hour: "2-digit",
	minute: "2-digit",
	second: "2-digit",
	hour12: false,
});

const colors: Record<LogLevel, InspectColor> = {
	[LogLevel.Error]: "red",
	[LogLevel.Warn]: "yellow",
	[LogLevel.Info]: "blue",
	[LogLevel.Debug]: "green",
	[LogLevel.Trace]: "white",
};
const names: Record<LogLevel, string> = {
	[LogLevel.Error]: "ERROR",
	[LogLevel.Warn]: "WARN ",
	[LogLevel.Info]: "INFO ",
	[LogLevel.Debug]: "DEBUG",
	[LogLevel.Trace]: "TRACE",
};

/**
 * A pretty console logger for Node.js environments. This logger uses ANSI escape codes to colorize
 * log output and make it more readable.
 */
export class PrettyConsoleLogger extends Logger {
	log({ level, message, context, path, timestamp }: LogData): void {
		const levelColor = colors[level];
		const levelName = names[level];

		const fields = Object.entries(context).map(
			([key, value]) => styleText(["cyan"], key + "=") + styleText(["white"], formatValue(value)),
		);

		ConsoleLogger.methodFor(level)(
			styleText(["gray"], formatter.format(timestamp)),
			styleText([levelColor], levelName),
			styleText(["cyan"], `[${path.join(":")}]`),
			styleText(["white"], message),
			...fields.map((field) => styleText(["gray"], field)),
		);
	}
}
