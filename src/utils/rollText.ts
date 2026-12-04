// Compact roll text for `core.onPlayerRoll` overlays: banners have room for
// "Perception" and "1d20+3", not "Wisdom (Perception) Check (Advantage)" and
// "1d20 + 2 + 1".
//
// The flavor arrives in the language of the client that rolled, which can differ
// from the language of the client that shows the overlay, so every known
// language is tried on every flavor instead of only the local one.

/** The dnd5e roll flavors of one language and the short label for each. */
interface RollVocabulary {
	/** Roll-mode words dnd5e appends in parentheses: Advantage, Disadvantage, Normal. */
	rollModes: string[];
	/** Item roll kinds dnd5e appends after "<item> - ". */
	itemRolls: string[];
	/** Check and save flavors, tried in order; the first match gives the label. */
	checks: [RegExp, (m: RegExpMatchArray) => string][];
}

// dnd5e strings: SkillPromptTitle, AbilityPromptTitle, SavePromptTitle,
// DeathSavingThrow, ToolPromptTitle, AttackRoll, DamageRoll, HEAL.HealingRoll,
// OtherFormula, Advantage, Disadvantage, Normal.
const EN: RollVocabulary = {
	rollModes: ['Advantage', 'Disadvantage', 'Normal'],
	itemRolls: ['Attack Roll', 'Damage Roll', 'Healing Roll', 'Other Formula'],
	checks: [
		[/^\S+ \((.+)\) Check$/, m => m[1]], // "Wisdom (Perception) Check" → skill
		[/^(.+) Ability Check$/, m => m[1]], // "Charisma Ability Check" → ability
		[/^(.+) Saving Throw$/, m => `${m[1]} Save`], // "Constitution Saving Throw", "Death Saving Throw"
		[/^(.+) Check$/, m => m[1]], // "Thieves' Tools Check" → tool
	],
};

// The same strings in the ru-ru translation module. Skill, ability and tool checks
// all start with "Проверка", saves (death saves included) with "Испытание".
// ru-ru capitalises every ability and tool name, and the capital letter keeps
// custom labels such as "Проверка на прочность" whole: unlike the English
// patterns, nothing marks the end of a Russian check. The save label keeps
// "Испытание", the Russian counterpart of "<ability> Save".
const RU: RollVocabulary = {
	rollModes: ['Преимущество', 'Помеха', 'Обычный'],
	itemRolls: ['Бросок атаки', 'Бросок урона', 'Бросок исцеления', 'Альтернативная формула'],
	checks: [
		[/^Проверка \S+ \((.+)\)$/, m => m[1]], // "Проверка Мудрость (Внимание)" → skill
		[/^Проверка (\p{Lu}.*)$/u, m => m[1]], // "Проверка Харизма", "Проверка Воровские инструменты"
		[/^Испытание (.+)$/, m => `Испытание ${m[1]}`], // "Испытание Выносливость", "Испытание против смерти"
	],
};

const VOCABULARIES = [EN, RU];

function escapeRegExp(text: string): string {
	return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const ROLL_MODE_SUFFIX = new RegExp(
	`\\s*\\((?:${VOCABULARIES.flatMap(v => v.rollModes).map(escapeRegExp).join('|')})\\)\\s*$`,
	'iu',
);
// "<item> - <roll kind>"; the item name is greedy, so names with " - " stay whole.
const ITEM_ROLL = new RegExp(
	`^(.+) - (?:${VOCABULARIES.flatMap(v => v.itemRolls).map(escapeRegExp).join('|')})$`,
	'u',
);

/** Label for a dnd5e check or save flavor in any known language, or undefined. */
function checkLabel(text: string): string | undefined {
	for (const vocabulary of VOCABULARIES) {
		for (const [pattern, label] of vocabulary.checks) {
			const match = text.match(pattern);
			if (match) return label(match);
		}
	}
	return undefined;
}

/**
 * Short label from a chat-message flavor. Recognises the dnd5e roll flavors in
 * English and in the ru-ru translation; anything else comes back trimmed and
 * stripped of HTML, and an empty flavor becomes `fallback`.
 *  - "Wisdom (Perception) Check (Advantage)" → "Perception"
 *  - "Charisma Ability Check" → "Charisma"
 *  - "Constitution Saving Throw" → "Constitution Save"
 *  - "Thieves' Tools Check" → "Thieves' Tools"
 *  - "Scimitar - Attack Roll", "Bite - Damage Roll" → "Scimitar", "Bite"
 *  - "Fraen Torn - Charisma (Persuasion) Check" (actor-prefixed) → "Persuasion"
 *  - "Проверка Мудрость (Внимание) (Преимущество)" → "Внимание"
 *  - "Проверка Харизма" → "Харизма"
 *  - "Испытание Выносливость (Помеха)" → "Испытание Выносливость"
 *  - "Скимитар - Бросок атаки" → "Скимитар"
 */
export function shortRollLabel(flavor: string, fallback = 'Roll'): string {
	const text = flavor.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().replace(ROLL_MODE_SUFFIX, '');
	if (!text) return fallback;
	const item = text.match(ITEM_ROLL);
	if (item) return item[1];
	const check = checkLabel(text);
	const dash = text.lastIndexOf(' - ');
	if (dash > 0) {
		const prefixed = checkLabel(text.slice(dash + 3));
		if (prefixed) return prefixed;
	}
	return check ?? text;
}

/**
 * Formula with its flat modifiers folded into one number and spaces removed:
 * "1d20 + 2 + 1" → "1d20+3", "1d20 + 0" → "1d20", "2d6 + 3 - 1" → "2d6+2".
 * Formulas with anything beyond `+`/`-` between terms (parentheses, `*`, `/`)
 * are returned with spaces removed only.
 */
export function shortRollFormula(formula: string): string {
	const compact = formula.replace(/\s+/g, '');
	if (/[()*/]/.test(compact)) return compact;
	const terms = compact.match(/[+-]?[^+-]+/g) ?? [];
	let flat = 0;
	const dice: string[] = [];
	for (const term of terms) {
		if (/^[+-]?\d+$/.test(term)) flat += Number(term);
		else dice.push(term);
	}
	if (dice.length === 0) return String(flat);
	let out = dice.map((d, i) => (i === 0 ? d.replace(/^\+/, '') : /^[+-]/.test(d) ? d : `+${d}`)).join('');
	if (flat > 0) out += `+${flat}`;
	else if (flat < 0) out += String(flat);
	return out;
}
