/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ family: NonNullable<unknown> }} Coworkers_Ai_Mark_With_FamilyInputs */

const en_coworkers_ai_mark_with_family = /** @type {(inputs: Coworkers_Ai_Mark_With_FamilyInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`AI co-worker, ${i?.family} model`)
};

const de_coworkers_ai_mark_with_family = /** @type {(inputs: Coworkers_Ai_Mark_With_FamilyInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`KI-Kolleg:in, Modell von ${i?.family}`)
};

/**
* | output |
* | --- |
* | "AI co-worker, {family} model" |
*
* @param {Coworkers_Ai_Mark_With_FamilyInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const coworkers_ai_mark_with_family = /** @type {((inputs: Coworkers_Ai_Mark_With_FamilyInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Coworkers_Ai_Mark_With_FamilyInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_coworkers_ai_mark_with_family(inputs)
	return en_coworkers_ai_mark_with_family(inputs)
});