/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Reminders_Weekday_MoInputs */

const en_reminders_weekday_mo = /** @type {(inputs: Reminders_Weekday_MoInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Mon`)
};

const de_reminders_weekday_mo = /** @type {(inputs: Reminders_Weekday_MoInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Mo`)
};

/**
* | output |
* | --- |
* | "Mon" |
*
* @param {Reminders_Weekday_MoInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const reminders_weekday_mo = /** @type {((inputs?: Reminders_Weekday_MoInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Reminders_Weekday_MoInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_reminders_weekday_mo(inputs)
	return en_reminders_weekday_mo(inputs)
});