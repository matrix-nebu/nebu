import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";
import json from "@eslint/json";
import markdown from "@eslint/markdown";
import prettier from "eslint-plugin-prettier/recommended";
import { defineConfig, globalIgnores } from "eslint/config";

export default defineConfig([
	globalIgnores(["**/dist/**", "**/coverage/**", "**/pnpm-lock.yaml"]),

	{
		files: ["**/*.{js,mjs,cjs,ts,mts,cts}"],
		plugins: { js },
		extends: ["js/recommended"],
		languageOptions: { globals: globals.node },
	},
	{
		files: ["**/*.{ts,mts,cts}"],
		extends: [tseslint.configs.strictTypeChecked, tseslint.configs.stylisticTypeChecked],
		languageOptions: {
			parserOptions: {
				project: "./tsconfig.eslint.json",
				projectService: false,
			},
		},
		rules: {
			"no-restricted-syntax": [
				"error",
				{
					selector: ':matches(PropertyDefinition, MethodDefinition)[accessibility="private"]',
					message: "Use #private instead",
				},
				{
					selector: ':matches(PropertyDefinition, MethodDefinition)[accessibility="public"]',
					message: "Avoid using the public modifier, as it is the default",
				},
				{
					selector: ':matches(PropertyDefinition, MethodDefinition)[accessibility="restricted"]',
					message: "Avoid using the restricted modifier",
				},
			],
			"@typescript-eslint/no-unnecessary-condition": [
				"error",
				{ allowConstantLoopConditions: "only-allowed-literals" },
			],
		},
	},
	{
		files: ["**/*.{js,mjs,cjs}", "*.config.{ts,mts,mjs}", "typedoc/**"],
		extends: [tseslint.configs.disableTypeChecked],
	},

	{ files: ["**/*.json"], plugins: { json }, language: "json/json", extends: ["json/recommended"] },

	{
		files: ["**/*.jsonc"],
		plugins: { json },
		language: "json/jsonc",
		extends: ["json/recommended"],
	},
	{
		files: ["**/*.json5"],
		plugins: { json },
		language: "json/json5",
		extends: ["json/recommended"],
	},
	{
		files: ["**/*.md"],
		plugins: { markdown },
		language: "markdown/gfm",
		extends: ["markdown/recommended"],
	},

	prettier,
]);
