import { distinctMistakes } from '$lib/engine/registry';
import type { ActivityEntry } from '$lib/engine/view';
import { additionEntry } from './addition';
import { anglesEntry } from './angles';
import { areaEntry } from './area';
import { bigNumbersEntry } from './big-numbers';
import { calendarEntry } from './calendar';
import { chanceEntry } from './chance';
import { probabilityEntry } from './probability';
import { circleEntry } from './circle';
import { clockEntry } from './clock';
import { columnEntry } from './column';
import { combinationsEntry } from './combinations';
import { compareEntry } from './compare';
import { compareDecimalsEntry } from './compare-decimals';
import { compareFractionsEntry } from './compare-fractions';
import { countingEntry } from './counting';
import { dataEntry } from './data';
import { decimalsEntry } from './decimals';
import { decimalAddSubEntry } from './decimal-add-sub';
import { decimalMulDivEntry } from './decimal-mul-div';
import { decimalMeasureEntry } from './decimal-measure';
import { divisibilityEntry } from './divisibility';
import { durationEntry } from './duration';
import { equalityEntry } from './equality';
import { equalPartsEntry } from './equal-parts';
import { equivalentFractionsEntry } from './equivalent-fractions';
import { fdpEntry } from './fdp';
import { fractionsEntry } from './fractions';
import { graphsEntry } from './graphs';
import { statsSummaryEntry } from './stats-summary';
import { fractionAddSameEntry } from './fraction-add-same';
import { fractionAddUnlikeEntry } from './fraction-add-unlike';
import { fractionMultiplyEntry } from './fraction-multiply';
import { fractionOfEntry } from './fraction-of';
import { mixedNumbersEntry } from './mixed-numbers';
import { gridEntry } from './grid';
import { groupsEntry } from './groups';
import { instructionsEntry } from './instructions';
import { inverseEntry } from './inverse';
import { moneyEntry } from './money';
import { massEntry } from './mass';
import { measureEntry } from './measure';
import { linesEntry } from './lines';
import { longDivisionEntry } from './long-division';
import { longMultiplicationEntry } from './long-multiplication';
import { powersOfTenEntry } from './powers-of-ten';
import { powersEntry } from './powers';
import { mentalEntry } from './mental';
import { negativeEntry } from './negative';
import { muldivEntry } from './muldiv';
import { combinedEntry } from './combined';
import { patternEntry } from './pattern';
import { percentagesEntry } from './percentages';
import { problemsEntry } from './problems';
import { proportionalityEntry } from './proportionality';
import { romanEntry } from './roman';
import { roundEntry } from './round';
import { rulerEntry } from './ruler';
import { placeValueEntry } from './place-value';
import { perimeterEntry } from './perimeter';
import { polygonsEntry } from './polygons';
import { positionEntry } from './position';
import { shapesEntry } from './shapes';
import { sexagesimalEntry } from './sexagesimal';
import { shareEntry } from './share';
import { solidPartsEntry } from './solid-parts';
import { solidsEntry } from './solids';
import { surfaceEntry } from './surface';
import { symmetryEntry } from './symmetry';
import { tablesEntry } from './tables';
import { unitConvertEntry } from './unit-convert';
import { subtractionEntry } from './subtraction';
import { subtraction10Entry } from './sub10';
import { to20Entry } from './to20';

/** Every shipped Activity with its view, by id. Registering a new Activity is one line here. */
export const ACTIVITIES = {
	subtraction: subtractionEntry,
	count: countingEntry,
	add: additionEntry,
	shapes: shapesEntry,
	solids: solidsEntry,
	'solid-parts': solidPartsEntry,
	lines: linesEntry,
	surface: surfaceEntry,
	symmetry: symmetryEntry,
	angles: anglesEntry,
	polygons: polygonsEntry,
	circle: circleEntry,
	grid: gridEntry,
	perimeter: perimeterEntry,
	area: areaEntry,
	place: placeValueEntry,
	'big-numbers': bigNumbersEntry,
	pattern: patternEntry,
	data: dataEntry,
	graphs: graphsEntry,
	'stats-summary': statsSummaryEntry,
	measure: measureEntry,
	compare: compareEntry,
	ruler: rulerEntry,
	sub10: subtraction10Entry,
	to20: to20Entry,
	column: columnEntry,
	round: roundEntry,
	roman: romanEntry,
	negative: negativeEntry,
	mental: mentalEntry,
	problems: problemsEntry,
	equality: equalityEntry,
	inverse: inverseEntry,
	instructions: instructionsEntry,
	chance: chanceEntry,
	probability: probabilityEntry,
	combinations: combinationsEntry,
	calendar: calendarEntry,
	position: positionEntry,
	clock: clockEntry,
	groups: groupsEntry,
	money: moneyEntry,
	tables: tablesEntry,
	share: shareEntry,
	'long-division': longDivisionEntry,
	'long-multiplication': longMultiplicationEntry,
	'powers-of-ten': powersOfTenEntry,
	mass: massEntry,
	'unit-convert': unitConvertEntry,
	duration: durationEntry,
	sexagesimal: sexagesimalEntry,
	divisibility: divisibilityEntry,
	muldiv: muldivEntry,
	powers: powersEntry,
	combined: combinedEntry,
	'equal-parts': equalPartsEntry,
	'equivalent-fractions': equivalentFractionsEntry,
	fractions: fractionsEntry,
	fdp: fdpEntry,
	'fraction-add-same': fractionAddSameEntry,
	'fraction-add-unlike': fractionAddUnlikeEntry,
	'fraction-multiply': fractionMultiplyEntry,
	'compare-fractions': compareFractionsEntry,
	'compare-decimals': compareDecimalsEntry,
	'fraction-of': fractionOfEntry,
	'mixed-numbers': mixedNumbersEntry,
	decimals: decimalsEntry,
	'decimal-add-sub': decimalAddSubEntry,
	'decimal-mul-div': decimalMulDivEntry,
	'decimal-measure': decimalMeasureEntry,
	percentages: percentagesEntry,
	proportionality: proportionalityEntry
};

// One erased entry type: each entry was type-checked by defineActivity, but Svelte components can't widen to `unknown` props.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyEntry = ActivityEntry<any, any, any, any>;

const ENTRIES: Record<string, AnyEntry> = ACTIVITIES;

/** The Activity and view a Unit uses, by Activity id. */
export function activityEntry(id: string): AnyEntry {
	const entry = ENTRIES[id];
	if (!entry) throw new Error(`Unknown Activity "${id}"`);
	return entry;
}

const MISTAKES = distinctMistakes(Object.values(ENTRIES).map((e) => e.activity));

/** A Diagnosed mistake some Activity can report; Backup import accepts only these. */
export const isDiagnosedMistake = (v: unknown): boolean => typeof v === 'string' && MISTAKES.has(v);
