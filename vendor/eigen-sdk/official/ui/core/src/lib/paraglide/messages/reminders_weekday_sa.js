/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Reminders_Weekday_SaInputs */

const en_reminders_weekday_sa = /** @type {(inputs: Reminders_Weekday_SaInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Sat`)
};

const de_reminders_weekday_sa = /** @type {(inputs: Reminders_Weekday_SaInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Sa`)
};

/**
* | output |
* | --- |
* | "Sat" |
*
* @param {Reminders_Weekday_SaInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const reminders_weekday_sa = /** @type {((inputs?: Reminders_Weekday_SaInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Reminders_Weekday_SaInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_reminders_weekday_sa(inputs)
	return en_reminders_weekday_sa(inputs)
});