/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Reminders_Every_DayInputs */

const en_reminders_every_day = /** @type {(inputs: Reminders_Every_DayInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Every day`)
};

const de_reminders_every_day = /** @type {(inputs: Reminders_Every_DayInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Jeden Tag`)
};

/**
* | output |
* | --- |
* | "Every day" |
*
* @param {Reminders_Every_DayInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const reminders_every_day = /** @type {((inputs?: Reminders_Every_DayInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Reminders_Every_DayInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_reminders_every_day(inputs)
	return en_reminders_every_day(inputs)
});