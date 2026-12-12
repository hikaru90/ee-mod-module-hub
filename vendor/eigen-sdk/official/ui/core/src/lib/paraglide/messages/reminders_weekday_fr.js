/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Reminders_Weekday_FrInputs */

const en_reminders_weekday_fr = /** @type {(inputs: Reminders_Weekday_FrInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Fri`)
};

const de_reminders_weekday_fr = /** @type {(inputs: Reminders_Weekday_FrInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Fr`)
};

/**
* | output |
* | --- |
* | "Fri" |
*
* @param {Reminders_Weekday_FrInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const reminders_weekday_fr = /** @type {((inputs?: Reminders_Weekday_FrInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Reminders_Weekday_FrInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_reminders_weekday_fr(inputs)
	return en_reminders_weekday_fr(inputs)
});