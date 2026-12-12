/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Domains_Choose_PlaceholderInputs */

const en_domains_choose_placeholder = /** @type {(inputs: Domains_Choose_PlaceholderInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Choose…`)
};

const de_domains_choose_placeholder = /** @type {(inputs: Domains_Choose_PlaceholderInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Wählen …`)
};

/**
* | output |
* | --- |
* | "Choose…" |
*
* @param {Domains_Choose_PlaceholderInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_choose_placeholder = /** @type {((inputs?: Domains_Choose_PlaceholderInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_Choose_PlaceholderInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_choose_placeholder(inputs)
	return en_domains_choose_placeholder(inputs)
});