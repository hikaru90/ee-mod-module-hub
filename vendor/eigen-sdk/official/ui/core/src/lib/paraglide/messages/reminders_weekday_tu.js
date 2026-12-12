/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Reminders_Weekday_TuInputs */

const en_reminders_weekday_tu = /** @type {(inputs: Reminders_Weekday_TuInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Tue`)
};

const de_reminders_weekday_tu = /** @type {(inputs: Reminders_Weekday_TuInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Di`)
};

/**
* | output |
* | --- |
* | "Tue" |
*
* @param {Reminders_Weekday_TuInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const reminders_weekday_tu = /** @type {((inputs?: Reminders_Weekday_TuInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Reminders_Weekday_TuInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_reminders_weekday_tu(inputs)
	return en_reminders_weekday_tu(inputs)
});