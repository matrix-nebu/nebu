import { LogLevel } from "./levels.js";
import { Logger } from "./logger.js";
import type { Dictionary } from "../types.js";

/**
 * A basic {@link Logger} instance that prints JSON-formatted logs to `globalThis.console`. This
 * logger is suitable for environments where structured logs are desired.
 */
export class JSONLogger extends Logger {
	log(level: LogLevel, message: string, context?: Dictionary<unknown>): void {
		console.log(
			JSON.stringify({
				timestamp: new Date().toISOString(),
				level,
				message,
				scopes: this.parentScopes(),
				context,
			}),
		);
	}
}
