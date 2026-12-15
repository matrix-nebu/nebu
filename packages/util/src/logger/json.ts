import { LogLevel } from "./levels.js";
import { Logger, type LoggerOptions, type Scope } from "./logger.js";
import type { Dictionary } from "../types.js";

export interface JSONLoggerPayload {
	timestamp: string;
	level: LogLevel;
	message: string;
	scopes: Scope[];
	context: Dictionary<unknown> | undefined;
}

export interface JSONLoggerOptions extends LoggerOptions {
	/** The function to call when a log is generated */
	cb?: (payload: JSONLoggerPayload) => void;
}

/**
 * A basic {@link Logger} instance that prints JSON-formatted logs to the provided callback `cb`
 * (by default, prints ND-JSON to `console.log`).
 *
 * Useful for structured logging as desired.
 */
export class JSONLogger extends Logger {
	#cb: (payload: JSONLoggerPayload) => void;

	constructor(options: JSONLoggerOptions) {
		super(options);
		this.#cb =
			options.cb ??
			((payload) => {
				console.log(JSON.stringify(payload));
			});
	}

	log(level: LogLevel, message: string, context?: Dictionary<unknown>): void {
		const data = {
			timestamp: new Date().toISOString(),
			level,
			message,
			scopes: this.parentScopes(),
			context,
		};
		this.#cb(data);
	}
}
