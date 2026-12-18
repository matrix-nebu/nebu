import { Logger, LogLevel } from "./logger.js";
import { ConsoleLogger } from "./console.js";
import type { Dictionary } from "../types.js";
import { styleText, type InspectColor } from "node:util";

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
	log(level: LogLevel, message: string, context?: Dictionary<unknown>): void {
		const logMethod = ConsoleLogger.methodFor(level);

		const mergedContext = { ...this.parentContexts(), ...context };
		const path = this.loggerPath().join(":");
		const levelColor = colors[level];
		const levelName = names[level];

		const ts = formatter.format(new Date());

		logMethod(
			styleText(["gray"], ts),
			styleText([levelColor], levelName),
			styleText(["cyan"], `[${path}]`),
			styleText(["white"], message),
			...(Object.keys(mergedContext).length > 0 ? [mergedContext] : []),
		);
	}
}
