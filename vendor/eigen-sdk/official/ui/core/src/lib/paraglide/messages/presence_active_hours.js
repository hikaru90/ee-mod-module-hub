/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ n: NonNullable<unknown> }} Presence_Active_HoursInputs */

const en_presence_active_hours = /** @type {(inputs: Presence_Active_HoursInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Active ${i?.n} h ago`)
};

const de_presence_active_hours = /** @type {(inputs: Presence_Active_HoursInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Vor ${i?.n} Std. aktiv`)
};

/**
* | output |
* | --- |
* | "Active {n} h ago" |
*
* @param {Presence_Active_HoursInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const presence_active_hours = /** @type {((inputs: Presence_Active_HoursInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Presence_Active_HoursInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_presence_active_hours(inputs)
	return en_presence_active_hours(inputs)
});