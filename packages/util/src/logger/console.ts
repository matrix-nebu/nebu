import { Logger, LogLevel } from "./logger.js";
import type { Dictionary } from "../types.js";

/**
 * A basic {@link Logger} instance that logs to `globalThis.console`.
 *
 * Usable in browser environments. For prettier logs in Node.js, use {@link PrettyConsoleLogger}
 * instead.
 */
export class ConsoleLogger extends Logger {
	static methodFor(level: LogLevel): (...args: unknown[]) => void {
		const funcs: Record<LogLevel, (...args: unknown[]) => void> = {
			[LogLevel.Error]: console.error.bind(console),
			[LogLevel.Warn]: console.warn.bind(console),
			[LogLevel.Info]: console.info.bind(console),
			[LogLevel.Debug]: console.debug.bind(console),
			[LogLevel.Trace]: console.log.bind(console),
		};
		return funcs[level];
	}

	log(level: LogLevel, message: string, context?: Dictionary<unknown>): void {
		const logMethod = ConsoleLogger.methodFor(level);

		const mergedContext = { ...this.parentContexts(), ...context };
		const path = this.loggerPath().join(":");

		logMethod(path, message, mergedContext);
	}
}
