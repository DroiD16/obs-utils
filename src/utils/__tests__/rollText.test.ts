import { describe, expect, it } from 'vitest';
import { shortRollFormula, shortRollLabel } from '../rollText.ts';

describe('shortRollLabel', () => {
	it.each([
		['Wisdom (Perception) Check', 'Perception'],
		['Charisma (Deception) Check (Advantage)', 'Deception'],
		['Charisma Ability Check', 'Charisma'],
		['Constitution Saving Throw', 'Constitution Save'],
		['Constitution Saving Throw (Advantage)', 'Constitution Save'],
		['Dexterity Saving Throw (Disadvantage)', 'Dexterity Save'],
		['Dexterity (Sleight of Hand) Check', 'Sleight of Hand'],
		['Death Saving Throw', 'Death Save'],
		['Thieves\' Tools Check', 'Thieves\' Tools'],
		['Longsword - Attack Roll', 'Longsword'],
		['Longsword - Attack Roll (Advantage)', 'Longsword'],
		['Bite - Damage Roll', 'Bite'],
		['Cure Wounds - Healing Roll', 'Cure Wounds'],
		['Experimental Elixir - Other Formula', 'Experimental Elixir'],
		['Crossbow, Light - Attack Roll', 'Crossbow, Light'],
		['Fraen Torn - Charisma (Persuasion) Check', 'Persuasion'],
		['Fraen Torn - Intelligence (History) Check', 'History'],
		['Fraen Torn - Wisdom Saving Throw (Advantage)', 'Wisdom Save'],
		['Eldritch Invocations: Investment of the Chain Master', 'Eldritch Invocations: Investment of the Chain Master'],
		['Initiative', 'Initiative'],
		['<span>Fireball</span> Damage', 'Fireball Damage'],
		['', 'Roll'],
		['  ', 'Roll'],
		// The same flavors from the ru-ru translation of dnd5e.
		['Проверка Мудрость (Внимание)', 'Внимание'],
		['Проверка Харизма (Обман) (Преимущество)', 'Обман'],
		['Проверка Мудрость (Выживание) (Помеха)', 'Выживание'],
		['Проверка Ловкость (Ловкость рук)', 'Ловкость рук'],
		['Проверка Харизма', 'Харизма'],
		['Проверка Харизма (Преимущество)', 'Харизма'],
		['Испытание Выносливость', 'Испытание Выносливость'],
		['Испытание Выносливость (Преимущество)', 'Испытание Выносливость'],
		['Испытание Ловкость (Помеха)', 'Испытание Ловкость'],
		['Испытание Мудрость (Обычный)', 'Испытание Мудрость'],
		['Испытание против смерти', 'Испытание против смерти'],
		['Проверка Воровские инструменты', 'Воровские инструменты'],
		['Длинный меч - Бросок атаки', 'Длинный меч'],
		['Длинный меч - Бросок атаки (Преимущество)', 'Длинный меч'],
		['Укус - Бросок урона', 'Укус'],
		['Лечение ран - Бросок исцеления', 'Лечение ран'],
		['Экспериментальный эликсир - Альтернативная формула', 'Экспериментальный эликсир'],
		['Арбалет, лёгкий - Бросок атаки', 'Арбалет, лёгкий'],
		['Фраен Торн - Проверка Харизма (Убеждение)', 'Убеждение'],
		['Фраен Торн - Проверка Интеллект (История)', 'История'],
		['Фраен Торн - Испытание Мудрость (Преимущество)', 'Испытание Мудрость'],
		['Инициатива', 'Инициатива'],
		['Выбирает результат из таблицы Погода на Чалте', 'Выбирает результат из таблицы Погода на Чалте'],
		['<span>Огненный шар</span> Урон', 'Огненный шар Урон'],
		['Проверка Мудрость (Внимание) (помеха)', 'Внимание'],
		['Зелье - большое - Бросок урона', 'Зелье - большое'],
		['Проверка Харизма (Wisdom) (Advantage)', 'Wisdom'],
		// Custom labels that only look like a check stay whole.
		['Проверка удачи', 'Проверка удачи'],
		['Проверка на прочность', 'Проверка на прочность'],
		['Зелье - Проверка концентрации', 'Зелье - Проверка концентрации'],
	])('%j → %j', (flavor, label) => {
		expect(shortRollLabel(flavor)).toBe(label);
	});

	it('uses the given fallback for an empty flavor', () => {
		expect(shortRollLabel('', 'Бросок')).toBe('Бросок');
		expect(shortRollLabel(' <br> ', 'Бросок')).toBe('Бросок');
		expect(shortRollLabel('Испытание Харизма', 'Бросок')).toBe('Испытание Харизма');
	});
});

describe('shortRollFormula', () => {
	it.each([
		['1d20 + 2 + 1', '1d20+3'],
		['1d20 + 0', '1d20'],
		['1d20 + 4 + 1', '1d20+5'],
		['1d20 + 0 + 2 + 1 + 0', '1d20+3'],
		['2d6 + 3 - 1', '2d6+2'],
		['1d8 + 1d6 + 3', '1d8+1d6+3'],
		['1d20 - 2', '1d20-2'],
		['2d20kh + 5', '2d20kh+5'],
		['4 + 7', '11'],
		['(1d6 + 2) * 2', '(1d6+2)*2'],
		['1d10', '1d10'],
	])('%j → %j', (formula, short) => {
		expect(shortRollFormula(formula)).toBe(short);
	});
});
