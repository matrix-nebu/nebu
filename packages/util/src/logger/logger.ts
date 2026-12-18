import type { Dictionary, Values } from "../types.js";

/**
 * All log levels supported by Nebu's logging system.
 */
export const LogLevel = {
	Trace: "trace",
	Debug: "debug",
	Info: "info",
	Warn: "warn",
	Error: "error",
} as const;
export type LogLevel = Values<typeof LogLevel>;

/**
 * The numerical priority of each log level. Lower numeric values are less severe.
 */
const LogLevelPriorities: Record<LogLevel, number> = {
	[LogLevel.Trace]: 0,
	[LogLevel.Debug]: 1,
	[LogLevel.Info]: 2,
	[LogLevel.Warn]: 3,
	[LogLevel.Error]: 4,
};

/**
 * Inputs when constructing a {@link Logger} instance.
 */
export interface LoggerOptions {
	/** The minimum level to log at. */
	minLevel?: LogLevel;

	/** The name of the logger. */
	name?: string;

	/** Additional context attached to this instance. */
	context?: Dictionary<unknown>;

	/** This logger's parent. */
	parent?: Logger;
}

/**
 * A parent logger name and context, used to model the hierarchy of loggers.
 */
export interface Scope {
	name: string;
	context: Dictionary<unknown>;
}

/** Values passed to a {@link Logger}'s `log` method. */
export interface LogData {
	/** The level of the log entry. */
	level: LogLevel;

	/** The message to log. */
	message: string;

	/** The names of all loggers in the hierarchy. */
	path: string[];

	/** The timestamp of the log entry. */
	timestamp: Date;

	/** Additional key-value pairs to include in the log entry. */
	context: Dictionary<unknown>;
}

/**
 * The generic logger interface for Nebu's logging system.
 */
export abstract class Logger {
	readonly options: Required<Omit<LoggerOptions, "parent">> & Pick<LoggerOptions, "parent">;

	constructor(options: LoggerOptions = {}) {
		this.options = {
			...options,
			minLevel: options.minLevel ?? LogLevel.Info,
			name: options.name ?? "nebu",
			context: options.context ?? {},
			parent: options.parent,
		};
	}

	/**
	 * Produce a log entry at the specified level. Subclasses implement this method to handle logs
	 * appropriately.
	 * @param level The severity, or level, of the log entry.
	 * @param message The message to log.
	 * @param context Any additional structured context to attach.
	 */
	protected abstract log(data: LogData): void;

	/**
	 * Create a child logger with the specified name and context.
	 * @param name The name of the child logger.
	 * @param context Any additional structured context to attach to the child logger.
	 * @returns A new {@link Logger} instance.
	 */
	child(name: string, context?: Dictionary<unknown>): this {
		const Constructor = this.constructor as new (options?: LoggerOptions) => this;

		return new Constructor({
			...this.options,
			name,
			context,
			parent: this,
		});
	}

	/**
	 * Get the parent scopes of this logger.
	 * @returns An array of parent {@link Scope}s.
	 */
	protected parentScopes(): Scope[] {
		const scopes: Scope[] = [];

		// eslint-disable-next-line @typescript-eslint/no-this-alias
		let current: Logger | undefined = this;
		while (current) {
			if (current.options.name) {
				scopes.unshift({ name: current.options.name, context: current.options.context });
			}
			current = current.options.parent;
		}
		return scopes;
	}

	/**
	 * Get the merged context from this logger and all parent loggers.
	 * More specific contexts take precedence over parent contexts.
	 *
	 * @returns A dictionary of merged context.
	 */
	protected parentContexts(): Dictionary<unknown> {
		// merge all contexts in the stack, with the most specific taking precedence
		return this.parentScopes().reduce((acc, scope) => ({ ...acc, ...scope.context }), {});
	}

	/**
	 * Get the names of this logger and all of its parents, starting from the root.
	 * @returns An array of logger names.
	 * @example
	 * ```ts
	 * const rootLogger = new Logger({ name: "root" });
	 * const childLogger = rootLogger.child("child");
	 * const grandchildLogger = childLogger.child("grandchild");
	 *
	 * console.log(grandchildLogger.loggerPath()); // ["root", "child", "grandchild"]
	 * ```
	 */
	protected loggerPath(): string[] {
		return this.parentScopes().map((scope) => scope.name);
	}

	/**
	 * Whether the logger should log at the specified level, based on the configured minimum level.
	 * @param level The severity, or level, of the log entry.
	 * @returns `true` if the logger should log at the specified level; otherwise, `false`.
	 */
	#shouldLog(level: LogLevel): boolean {
		return LogLevelPriorities[level] >= LogLevelPriorities[this.options.minLevel];
	}

	/** Check if the logger should log a message at the specified level, and if so, execute it. */
	#handle(level: LogLevel, message: string, context?: Dictionary<unknown>): void {
		if (!this.#shouldLog(level)) return;

		this.log({
			level,
			message,
			context: { ...this.parentContexts(), ...context },
			path: this.loggerPath(),
			timestamp: new Date(),
		});
	}

	/**
	 * Log a message at the `trace` level.
	 * @param message The message to log.
	 * @param context Any additional structured context to attach. This is arbitrary key-value data
	 * that may contain arbitrary values; how it is serialized is up to the logger in use.
	 */
	trace(message: string, context?: Dictionary<unknown>): void {
		this.#handle(LogLevel.Trace, message, context);
	}

	/**
	 * Log a message at the `debug` level.
	 * @param message The message to log.
	 * @param context Any additional structured context to attach. This is arbitrary key-value data
	 * that may contain arbitrary values; how it is serialized is up to the logger in use.
	 */
	debug(message: string, context?: Dictionary<unknown>): void {
		this.#handle(LogLevel.Debug, message, context);
	}

	/**
	 * Log a message at the `info` level.
	 * @param message The message to log.
	 * @param context Any additional structured context to attach. This is arbitrary key-value data
	 * that may contain arbitrary values; how it is serialized is up to the logger in use.
	 */
	info(message: string, context?: Dictionary<unknown>): void {
		this.#handle(LogLevel.Info, message, context);
	}

	/**
	 * Log a message at the `warn` level.
	 * @param message The message to log.
	 * @param context Any additional structured context to attach. This is arbitrary key-value data
	 * that may contain arbitrary values; how it is serialized is up to the logger in use.
	 */
	warn(message: string, context?: Dictionary<unknown>): void {
		this.#handle(LogLevel.Warn, message, context);
	}

	/**
	 * Log a message at the `error` level.
	 * @param message The message to log.
	 * @param context Any additional structured context to attach. This is arbitrary key-value data
	 * that may contain arbitrary values; how it is serialized is up to the logger in use.
	 */
	error(message: string, context?: Dictionary<unknown>): void {
		this.#handle(LogLevel.Error, message, context);
	}
}
