import { Logger, LogLevel, type LogData } from "./logger.js";

const funcs: Record<LogLevel, (...args: unknown[]) => void> = {
	[LogLevel.Error]: console.error.bind(console),
	[LogLevel.Warn]: console.warn.bind(console),
	[LogLevel.Info]: console.info.bind(console),
	[LogLevel.Debug]: console.debug.bind(console),
	[LogLevel.Trace]: console.log.bind(console),
};

/**
 * A basic {@link Logger} instance that logs to `globalThis.console`.
 *
 * Usable in browser environments. For prettier logs in Node.js, use {@link PrettyConsoleLogger}
 * instead.
 */
export class ConsoleLogger extends Logger {
	static methodFor(level: LogLevel): (...args: unknown[]) => void {
		return funcs[level];
	}

	log({ level, message, context, path }: LogData): void {
		ConsoleLogger.methodFor(level)(path, message, context);
	}
}
