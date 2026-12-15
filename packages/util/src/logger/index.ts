import type { Values } from "../types.js";
export * from "./logger.js";
export * from "./console.js";
export * from "./pretty-console.js";
export * from "./json.js";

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
