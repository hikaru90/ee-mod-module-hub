/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Domains_No_EndingsInputs */

const en_domains_no_endings = /** @type {(inputs: Domains_No_EndingsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No endings are offered for that name. Try another one.`)
};

const de_domains_no_endings = /** @type {(inputs: Domains_No_EndingsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Für diesen Namen gibt es keine Endungen. Versuch einen anderen.`)
};

/**
* | output |
* | --- |
* | "No endings are offered for that name. Try another one." |
*
* @param {Domains_No_EndingsInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_no_endings = /** @type {((inputs?: Domains_No_EndingsInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_No_EndingsInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_no_endings(inputs)
	return en_domains_no_endings(inputs)
});