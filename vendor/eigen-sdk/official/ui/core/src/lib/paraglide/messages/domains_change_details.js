/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Domains_Change_DetailsInputs */

const en_domains_change_details = /** @type {(inputs: Domains_Change_DetailsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`← Change details`)
};

const de_domains_change_details = /** @type {(inputs: Domains_Change_DetailsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`← Angaben ändern`)
};

/**
* | output |
* | --- |
* | "← Change details" |
*
* @param {Domains_Change_DetailsInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_change_details = /** @type {((inputs?: Domains_Change_DetailsInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_Change_DetailsInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_change_details(inputs)
	return en_domains_change_details(inputs)
});