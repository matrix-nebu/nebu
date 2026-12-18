import { Logger, type LoggerOptions, type LogData } from "./logger.js";

export interface JSONLoggerOptions extends LoggerOptions {
	/** The function to call when a log is generated */
	cb?: (payload: LogData) => void;
}

/**
 * A basic {@link Logger} instance that prints JSON-formatted logs to the provided callback `cb`
 * (by default, prints ND-JSON to `console.log`).
 *
 * Useful for structured logging as desired.
 */
export class JSONLogger extends Logger {
	#cb: (payload: LogData) => void;

	constructor(options: JSONLoggerOptions) {
		super(options);
		this.#cb =
			options.cb ??
			((payload) => {
				console.log(JSON.stringify(payload));
			});
	}

	log(data: LogData): void {
		this.#cb(data);
	}
}
