import { LogLevel } from "./logger.js";
import { JSONLogger } from "./json.js";
import { describe, test, expect, vi } from "vitest";

describe("JSONLogger", () => {
	test("calls the callback with correct payload", () => {
		const cb = vi.fn();
		const logger = new JSONLogger({ cb });
		const child = logger.child("child-scope", { childKey: "childValue" });

		logger.info("test message", { key: "value" });
		child.info("child message", { childKey: "childValue" });

		expect(cb).toHaveBeenCalledTimes(2);
		expect(cb).toHaveBeenNthCalledWith(
			1,
			expect.objectContaining({
				level: LogLevel.Info,
				message: "test message",
				scopes: [
					{
						name: "nebu",
						context: {},
					},
				],
				context: { key: "value" },
			}),
		);
		expect(cb).toHaveBeenNthCalledWith(
			2,
			expect.objectContaining({
				level: LogLevel.Info,
				message: "child message",
				scopes: [
					{
						name: "nebu",
						context: {},
					},
					{ name: "child-scope", context: { childKey: "childValue" } },
				],
				context: { childKey: "childValue" },
			}),
		);
	});
});
