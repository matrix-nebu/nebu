import { LogLevel } from "./levels.js";
import { Logger } from "./logger.js";
import type { Dictionary } from "../types.js";

/**
 * A basic {@link Logger} instance that logs to `globalThis.console`.
 *
 * Usable in browser environments. For prettier logs in Node.js, use {@link PrettyConsoleLogger}
 * instead.
 */
export class ConsoleLogger extends Logger {
	static methodFor(level: LogLevel): (...args: unknown[]) => void {
		switch (level) {
			case LogLevel.Error:
				return console.error.bind(console);
			case LogLevel.Warn:
				return console.warn.bind(console);
			case LogLevel.Info:
				return console.info.bind(console);
			case LogLevel.Debug:
				return console.debug.bind(console);
			default:
				return console.log.bind(console);
		}
	}

	log(level: LogLevel, message: string, context?: Dictionary<unknown>): void {
		const logMethod = ConsoleLogger.methodFor(level);

		const mergedContext = this.mergeContexts(context);

		const path = this.loggerPath().join(":");

		logMethod(path, message, mergedContext);
	}
}
