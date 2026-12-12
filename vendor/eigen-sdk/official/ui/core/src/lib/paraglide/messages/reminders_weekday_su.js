/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Reminders_Weekday_SuInputs */

const en_reminders_weekday_su = /** @type {(inputs: Reminders_Weekday_SuInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Sun`)
};

const de_reminders_weekday_su = /** @type {(inputs: Reminders_Weekday_SuInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`So`)
};

/**
* | output |
* | --- |
* | "Sun" |
*
* @param {Reminders_Weekday_SuInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const reminders_weekday_su = /** @type {((inputs?: Reminders_Weekday_SuInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Reminders_Weekday_SuInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_reminders_weekday_su(inputs)
	return en_reminders_weekday_su(inputs)
});