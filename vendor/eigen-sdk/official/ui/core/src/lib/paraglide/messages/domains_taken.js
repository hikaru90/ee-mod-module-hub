/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Domains_TakenInputs */

const en_domains_taken = /** @type {(inputs: Domains_TakenInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Taken`)
};

const de_domains_taken = /** @type {(inputs: Domains_TakenInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Vergeben`)
};

/**
* | output |
* | --- |
* | "Taken" |
*
* @param {Domains_TakenInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_taken = /** @type {((inputs?: Domains_TakenInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_TakenInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_taken(inputs)
	return en_domains_taken(inputs)
});