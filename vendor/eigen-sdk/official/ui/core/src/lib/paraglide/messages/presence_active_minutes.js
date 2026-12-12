/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ n: NonNullable<unknown> }} Presence_Active_MinutesInputs */

const en_presence_active_minutes = /** @type {(inputs: Presence_Active_MinutesInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Active ${i?.n} min ago`)
};

const de_presence_active_minutes = /** @type {(inputs: Presence_Active_MinutesInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Vor ${i?.n} Min. aktiv`)
};

/**
* | output |
* | --- |
* | "Active {n} min ago" |
*
* @param {Presence_Active_MinutesInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const presence_active_minutes = /** @type {((inputs: Presence_Active_MinutesInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Presence_Active_MinutesInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_presence_active_minutes(inputs)
	return en_presence_active_minutes(inputs)
});