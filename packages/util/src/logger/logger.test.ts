import { Dictionary } from "../types.js";
import { LogLevel } from "./levels.js";
import { Scope, Logger } from "./logger.js";
import { describe, test, expect } from "vitest";

/**
 * Mock logger implementation which stores all log calls in an array.
 * Also exposes protected methods of Logger for testing
 */
class TestLogger extends Logger {
	logs: Parameters<Logger["log"]>[] = [];

	log(...args: Parameters<Logger["log"]>): void {
		this.logs.push(args);
	}

	parentScopes(): Scope[] {
		return super.parentScopes();
	}

	mergeContexts(context?: Dictionary<unknown>): Dictionary<unknown> {
		return super.mergeContexts(context);
	}

	loggerPath(): string[] {
		return super.loggerPath();
	}
}

describe("Logger", () => {
	test("properly forwards logs of all levels", () => {
		const logger = new TestLogger({ level: LogLevel.Trace });
		logger.trace("trace message", { trace: true });
		logger.debug("debug message", { debug: true });
		logger.info("info message", { info: true });
		logger.warn("warn message", { warn: true });
		logger.error("error message", { error: true });

		expect(logger.logs).toEqual([
			[LogLevel.Trace, "trace message", { trace: true }],
			[LogLevel.Debug, "debug message", { debug: true }],
			[LogLevel.Info, "info message", { info: true }],
			[LogLevel.Warn, "warn message", { warn: true }],
			[LogLevel.Error, "error message", { error: true }],
		]);
	});

	test("does not log messages below the configured level", () => {
		const logger = new TestLogger({ level: LogLevel.Warn });
		logger.trace("trace message");
		logger.debug("debug message");
		logger.info("info message");
		logger.warn("warn message");
		logger.error("error message");

		expect(logger.logs).toEqual([
			[LogLevel.Warn, "warn message", undefined],
			[LogLevel.Error, "error message", undefined],
		]);
	});

	describe("children", () => {
		test("can create child loggers which reference itself", () => {
			const parentLogger = new TestLogger({ level: LogLevel.Debug, name: "parent" });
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

			expect(c.mergeContexts({ d: 4 })).toEqual({
				a: 1,
				b: 2,
				c: 3,
				d: 4,
			});
		});

		test("most specific scope wins", () => {
			const parent = new TestLogger({ name: "parent", context: { key: "parent" } });
			const child = parent.child("child", { key: "child", key2: "child" });

			expect(child.mergeContexts({ key2: "override" })).toEqual({
				key: "child",
				key2: "override",
			});
		});
	});
});
