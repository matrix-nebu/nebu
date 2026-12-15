import type { Dictionary } from "../types.js";
import { LogLevel } from "./levels.js";

/**
 * Inputs when constructing a {@link Logger} instance.
 */
export interface LoggerOptions {
	/** The minimum level to log at. */
	level?: LogLevel;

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

/**
 * The generic logger interface for Nebu's logging system.
 */
export abstract class Logger {
	readonly options: Required<Omit<LoggerOptions, "parent">> & Pick<LoggerOptions, "parent">;

	constructor(options: LoggerOptions = {}) {
		this.options = {
			...options,
			level: options.level ?? LogLevel.Info,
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
	protected abstract log(level: LogLevel, message: string, context?: Dictionary<unknown>): void;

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
	 * Get the merged context from all parent loggers.
	 * @returns A dictionary of merged context.
	 */
	#parentContexts(): Dictionary<unknown> {
		// merge all contexts in the stack, with the most specific taking precedence
		return this.parentScopes().reduce((acc, scope) => ({ ...acc, ...scope.context }), {});
	}

	/**
	 * Merge the provided context with the parent contexts.
	 * @param context The context for one specific log entry.
	 * @returns A dictionary of merged context.
	 */
	protected mergeContexts(context?: Dictionary<unknown>): Dictionary<unknown> {
		return {
			...this.#parentContexts(),
			...context,
		};
	}

	/**
	 * Get the logger path as an array of names from the root logger to this logger.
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
		const priorities: Record<LogLevel, number> = {
			[LogLevel.Trace]: 0,
			[LogLevel.Debug]: 1,
			[LogLevel.Info]: 2,
			[LogLevel.Warn]: 3,
			[LogLevel.Error]: 4,
		};

		return priorities[level] >= priorities[this.options.level];
	}

	/** Check if the logger should log a message at the specified level, and if so, execute it. */
	#handle(level: LogLevel, message: string, context?: Dictionary<unknown>): void {
		if (!this.#shouldLog(level)) return;
		this.log(level, message, context);
	}

	/**
	 * Log a message at the `trace` level.
	 * @param message The message to log.
	 * @param context Any additional structured context to attach.
	 */
	trace(message: string, context?: Dictionary<unknown>): void {
		this.#handle(LogLevel.Trace, message, context);
	}

	/**
	 * Log a message at the `debug` level.
	 * @param message The message to log.
	 * @param context Any additional structured context to attach.
	 */
	debug(message: string, context?: Dictionary<unknown>): void {
		this.#handle(LogLevel.Debug, message, context);
	}

	/**
	 * Log a message at the `info` level.
	 * @param message The message to log.
	 * @param context Any additional structured context to attach.
	 */
	info(message: string, context?: Dictionary<unknown>): void {
		this.#handle(LogLevel.Info, message, context);
	}

	/**
	 * Log a message at the `warn` level.
	 * @param message The message to log.
	 * @param context Any additional structured context to attach.
	 */
	warn(message: string, context?: Dictionary<unknown>): void {
		this.#handle(LogLevel.Warn, message, context);
	}

	/**
	 * Log a message at the `error` level.
	 * @param message The message to log.
	 * @param context Any additional structured context to attach.
	 */
	error(message: string, context?: Dictionary<unknown>): void {
		this.#handle(LogLevel.Error, message, context);
	}
}
