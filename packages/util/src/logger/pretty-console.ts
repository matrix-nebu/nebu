import { Logger, LogLevel } from "./logger.js";
import { ConsoleLogger } from "./console.js";
import type { Dictionary } from "../types.js";
import { styleText, type InspectColor } from "node:util";

const formatter = new Intl.DateTimeFormat("en-US", {
	hour: "2-digit",
	minute: "2-digit",
	second: "2-digit",
	fractionalSecondDigits: 3,
	hour12: false,
});

/**
 * A pretty console logger for Node.js environments. This logger uses ANSI escape codes to colorize
 * log output and make it more readable.
 */
export class PrettyConsoleLogger extends Logger {
	static colorFor(level: LogLevel): InspectColor {
		switch (level) {
			case LogLevel.Error:
				return "red";
			case LogLevel.Warn:
				return "yellow";
			case LogLevel.Info:
				return "blue";
			case LogLevel.Debug:
				return "green";
			default:
				return "white";
		}
	}

	static nameFor(level: LogLevel): string {
		switch (level) {
			case LogLevel.Error:
				return "ERROR";
			case LogLevel.Warn:
				return "WARN ";
			case LogLevel.Info:
				return "INFO ";
			case LogLevel.Debug:
				return "DEBUG";
			default:
				return "LOG  ";
		}
	}

	log(level: LogLevel, message: string, context?: Dictionary<unknown>): void {
		const logMethod = ConsoleLogger.methodFor(level);

		const mergedContext = this.mergeContexts(context);
		const path = this.loggerPath().join(":");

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
		const levelColor = colors[level];
		const levelName = names[level];

		const ts = formatter.format(new Date());

		const styledTimestamp = styleText(["gray"], ts);
		const styledLevel = styleText([levelColor], levelName);
		const styledPath = styleText(["cyan"], `[${path}]`);
		const styledMessage = styleText(["white"], message);

		if (Object.keys(mergedContext).length > 0) {
			logMethod(styledTimestamp, styledLevel, styledPath, styledMessage, mergedContext);
		} else {
			logMethod(styledTimestamp, styledLevel, styledPath, styledMessage);
		}
	}
}
