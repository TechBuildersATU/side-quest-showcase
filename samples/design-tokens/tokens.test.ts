import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { contrastRatio } from "@/lib/color";

/*
 * R3.1 "Jeton" tokens (src/styles/tokens.css) and level fields (src/styles/levels.css).
 * Every text token is checked on both ends of its level's gradient and on paper (CLAUDE.md §4.9).
 */

const read = (file: string) =>
	readFileSync(
		new URL(`../../src/styles/${file}`, import.meta.url),
		"utf8",
	).replace(/\/\*[\s\S]*?\*\//g, "");

type Vars = Record<string, string>;

/** Flat CSS only: `selector, selector { --name: #rrggbb; … }` → one entry per block. */
function blocks(css: string): { selectors: string[]; vars: Vars }[] {
	const out: { selectors: string[]; vars: Vars }[] = [];
	for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
		const vars: Vars = {};
		for (const v of (m[2] as string).matchAll(
			/--([\w-]+):\s*(#[0-9a-fA-F]{6})\s*;/g,
		)) {
			vars[v[1] as string] = (v[2] as string).toLowerCase();
		}
		out.push({
			selectors: (m[1] as string).split(",").map((s) => s.trim()),
			vars,
		});
	}
	return out;
}

const all = [...blocks(read("tokens.css")), ...blocks(read("levels.css"))];

/** What an element with this selector sees: :root first, then its own blocks in source order. */
function context(selector: string): Vars {
	const vars: Vars = {};
	for (const sel of [":root", selector]) {
		for (const b of all)
			if (b.selectors.includes(sel)) Object.assign(vars, b.vars);
	}
	return vars;
}

function own(selector: string): Vars {
	const vars: Vars = {};
	for (const b of all)
		if (b.selectors.includes(selector)) Object.assign(vars, b.vars);
	return vars;
}

const STAGES = ["waiting", "free", "focus", "quiz", "game", "closing"] as const;

/** Text tokens a level or paper must set, so nothing leaks in from the context around it. */
const TEXT = [
	"foreground",
	"muted-foreground",
	"primary",
	"sun-text",
	"success",
	"danger",
	"destructive",
	"warning",
	"info",
] as const;

function pass(
	text: string | undefined,
	surface: string | undefined,
	min = 4.5,
) {
	expect(text, "text is not a hex colour").toBeDefined();
	expect(surface, "surface is not a hex colour").toBeDefined();
	expect(
		contrastRatio(text as string, surface as string),
		`${text} on ${surface}`,
	).toBeGreaterThanOrEqual(min);
}

describe("design tokens: levels", () => {
	for (const stage of STAGES) {
		const vars = context(`.lv-${stage}`);
		describe(stage, () => {
			for (const end of ["lv-a", "lv-b"] as const) {
				for (const text of TEXT) {
					it(`${text} on ${end} passes AA (4.5:1)`, () => {
						pass(vars[text], vars[end]);
					});
				}
				it(`input edge on ${end} passes 3:1`, () => {
					pass(vars.input, vars[end], 3);
				});
			}
			it("primary-foreground on primary passes AA", () => {
				pass(vars["primary-foreground"], vars.primary);
			});
			it("foreground on background passes AA", () => {
				pass(vars.foreground, vars.background);
			});
			it("stage colour pair passes AA", () => {
				pass(vars[`stage-${stage}-fg`], vars[`stage-${stage}`]);
			});
		});
	}

	it("every level sets every text token", () => {
		for (const sel of [
			":root",
			".lv-free",
			".lv-focus",
			".lv-game",
			".lv-closing",
			".lv-waiting",
			".lv-quiz",
		]) {
			const vars = own(sel);
			for (const text of TEXT)
				expect(vars[text], `${sel} --${text}`).toBeDefined();
		}
	});
});

describe("design tokens: paper", () => {
	const paper = context(".paper");
	const surfaces = { card: paper.card, muted: paper.muted };

	for (const [name, surface] of Object.entries(surfaces)) {
		for (const text of TEXT) {
			it(`${text} on ${name} passes AA (4.5:1)`, () => {
				pass(paper[text], surface);
			});
		}
		it(`input edge on ${name} passes 3:1`, () => {
			pass(paper.input, surface, 3);
		});
	}

	it("primary-foreground on primary passes AA", () => {
		pass(paper["primary-foreground"], paper.primary);
	});

	it("card-foreground on card passes AA", () => {
		pass(paper["card-foreground"], paper.card);
	});

	it("paper sets every text token", () => {
		const vars = own(".paper");
		for (const text of TEXT) expect(vars[text], `--${text}`).toBeDefined();
	});

	it("cards, popovers, accent and secondary surfaces are paper", () => {
		const paperBlock = all.find((b) => b.selectors.includes(".paper"));
		for (const sel of [
			".bg-card",
			".bg-popover",
			".bg-accent",
			".bg-secondary",
		]) {
			expect(paperBlock?.selectors).toContain(sel);
		}
	});
});

describe("design tokens: chips and keys", () => {
	const root = context(":root");
	for (const surface of ["sun", "ok", "bad", "card", "secondary", "accent"]) {
		it(`ink on ${surface} passes AA`, () => {
			pass(root.murekkep, root[surface]);
		});
	}
});
