import { Dictionary } from "../types.js";
import { Scope, Logger, LogLevel, LogData } from "./logger.js";
import { describe, test, expect } from "vitest";

const anyDate = expect.any(Date) as Date;

/**
 * Mock logger implementation which stores all log calls in an array.
 * Also exposes protected methods of Logger for testing
 */
class TestLogger extends Logger {
	logs: LogData[] = [];

	log(data: LogData): void {
		this.logs.push(data);
	}

	parentScopes(): Scope[] {
		return super.parentScopes();
	}

	parentContexts(): Dictionary<unknown> {
		return super.parentContexts();
	}

	loggerPath(): string[] {
		return super.loggerPath();
	}
}

describe("Logger", () => {
	test("properly forwards logs of all levels", () => {
		const logger = new TestLogger({ minLevel: LogLevel.Trace });
		logger.trace("trace message", { trace: true });
		logger.debug("debug message", { debug: true });
		logger.info("info message", { info: true });
		logger.warn("warn message", { warn: true });
		logger.error("error message", { error: true });

		expect(logger.logs).toEqual([
			{
				level: LogLevel.Trace,
				message: "trace message",
				context: { trace: true },
				path: ["nebu"],
				timestamp: anyDate,
			},
			{
				level: LogLevel.Debug,
				message: "debug message",
				context: { debug: true },
				path: ["nebu"],
				timestamp: anyDate,
			},
			{
				level: LogLevel.Info,
				message: "info message",
				context: { info: true },
				path: ["nebu"],
				timestamp: anyDate,
			},
			{
				level: LogLevel.Warn,
				message: "warn message",
				context: { warn: true },
				path: ["nebu"],
				timestamp: anyDate,
			},
			{
				level: LogLevel.Error,
				message: "error message",
				context: { error: true },
				path: ["nebu"],
				timestamp: anyDate,
			},
		]);
	});

	test("does not log messages below the configured level", () => {
		const logger = new TestLogger({ minLevel: LogLevel.Warn });
		logger.trace("trace message");
		logger.debug("debug message");
		logger.info("info message");
		logger.warn("warn message");
		logger.error("error message");

		expect(logger.logs).toEqual([
			{
				level: LogLevel.Warn,
				message: "warn message",
				context: {},
				path: ["nebu"],
				timestamp: anyDate,
			},
			{
				level: LogLevel.Error,
				message: "error message",
				context: {},
				path: ["nebu"],
				timestamp: anyDate,
			},
		]);
	});

	describe("children", () => {
		test("can create child loggers which reference itself", () => {
			const parentLogger = new TestLogger({ minLevel: LogLevel.Debug, name: "parent" });
			const childLogger = parentLogger.child("child", { childContext: true });

			expect(childLogger.options.parent).toBe(parentLogger);
			expect(childLogger.options.name).toBe("child");
			expect(childLogger.options.context).toEqual({ childContext: true });
		});

		test("child loggers have correct path", () => {
			const a = new TestLogger({ name: "a" });
			const b = a.child("b");
			const c = b.child("c");

			expect(c.loggerPath()).toEqual(["a", "b", "c"]);
		});

		test("additional fields are carried to children", () => {
			const a = new TestLogger({ name: "a", extra: "extra" } as never);
			const b = a.child("b");

			// eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access
			expect((b.options as any).extra).toBe("extra");
		});
	});

	describe("context merging", () => {
		test("properly walks all parent scopes", () => {
			const a = new TestLogger({ name: "a", context: { a: 1 } });
			const b = a.child("b", { b: 2 });
			const c = b.child("c", { c: 3 });

			expect(c.parentScopes()).toEqual([
				{ name: "a", context: { a: 1 } },
				{ name: "b", context: { b: 2 } },
				{ name: "c", context: { c: 3 } },
			]);
		});

		test("merges contexts from all parent scopes", () => {
			const a = new TestLogger({ name: "a", context: { a: 1 } });
			const b = a.child("b", { b: 2 });
			const c = b.child("c", { c: 3 });

			expect(c.parentContexts()).toEqual({
				a: 1,
				b: 2,
				c: 3,
			});
		});

		test("most specific scope wins", () => {
			const parent = new TestLogger({ name: "parent", context: { key: "parent" } });
			const child = parent.child("child", { key: "child", key2: "child" });

			expect(child.parentContexts()).toEqual({
				key: "child",
				key2: "child",
			});
		});
	});
});
