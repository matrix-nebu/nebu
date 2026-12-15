import { Logger } from "./logger.js";

/** A no-op logger. */
export class NullLogger extends Logger {
	static readonly instance = new NullLogger();

	log(): void {
		// no-op
	}
}
