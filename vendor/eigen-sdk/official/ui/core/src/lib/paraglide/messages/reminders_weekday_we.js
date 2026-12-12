/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Reminders_Weekday_WeInputs */

const en_reminders_weekday_we = /** @type {(inputs: Reminders_Weekday_WeInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Wed`)
};

const de_reminders_weekday_we = /** @type {(inputs: Reminders_Weekday_WeInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Mi`)
};

/**
* | output |
* | --- |
* | "Wed" |
*
* @param {Reminders_Weekday_WeInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const reminders_weekday_we = /** @type {((inputs?: Reminders_Weekday_WeInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Reminders_Weekday_WeInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_reminders_weekday_we(inputs)
	return en_reminders_weekday_we(inputs)
});