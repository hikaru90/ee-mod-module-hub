/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Domains_RegionInputs */

const en_domains_region = /** @type {(inputs: Domains_RegionInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`State or region (optional)`)
};

const de_domains_region = /** @type {(inputs: Domains_RegionInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Bundesland oder Region (optional)`)
};

/**
* | output |
* | --- |
* | "State or region (optional)" |
*
* @param {Domains_RegionInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_region = /** @type {((inputs?: Domains_RegionInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_RegionInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_region(inputs)
	return en_domains_region(inputs)
});