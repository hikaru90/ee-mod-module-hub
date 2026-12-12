/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Reminders_WeekdaysInputs */

const en_reminders_weekdays = /** @type {(inputs: Reminders_WeekdaysInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Weekdays`)
};

const de_reminders_weekdays = /** @type {(inputs: Reminders_WeekdaysInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Wochentage`)
};

/**
* | output |
* | --- |
* | "Weekdays" |
*
* @param {Reminders_WeekdaysInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const reminders_weekdays = /** @type {((inputs?: Reminders_WeekdaysInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Reminders_WeekdaysInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_reminders_weekdays(inputs)
	return en_reminders_weekdays(inputs)
});