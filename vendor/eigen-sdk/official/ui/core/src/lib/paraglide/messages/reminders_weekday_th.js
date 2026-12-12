/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Reminders_Weekday_ThInputs */

const en_reminders_weekday_th = /** @type {(inputs: Reminders_Weekday_ThInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Thu`)
};

const de_reminders_weekday_th = /** @type {(inputs: Reminders_Weekday_ThInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Do`)
};

/**
* | output |
* | --- |
* | "Thu" |
*
* @param {Reminders_Weekday_ThInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const reminders_weekday_th = /** @type {((inputs?: Reminders_Weekday_ThInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Reminders_Weekday_ThInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_reminders_weekday_th(inputs)
	return en_reminders_weekday_th(inputs)
});