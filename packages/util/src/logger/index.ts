import type { Values } from "../types.js";
export * from "./logger.js";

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
