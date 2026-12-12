/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ n: NonNullable<unknown> }} Presence_Active_DaysInputs */

const en_presence_active_days = /** @type {(inputs: Presence_Active_DaysInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Active ${i?.n} days ago`)
};

const de_presence_active_days = /** @type {(inputs: Presence_Active_DaysInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Vor ${i?.n} Tagen aktiv`)
};

/**
* | output |
* | --- |
* | "Active {n} days ago" |
*
* @param {Presence_Active_DaysInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const presence_active_days = /** @type {((inputs: Presence_Active_DaysInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Presence_Active_DaysInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_presence_active_days(inputs)
	return en_presence_active_days(inputs)
});