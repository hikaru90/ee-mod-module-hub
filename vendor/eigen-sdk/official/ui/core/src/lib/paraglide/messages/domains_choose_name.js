/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown> }} Domains_Choose_NameInputs */

const en_domains_choose_name = /** @type {(inputs: Domains_Choose_NameInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Choose ${i?.name}`)
};

const de_domains_choose_name = /** @type {(inputs: Domains_Choose_NameInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.name} wählen`)
};

/**
* | output |
* | --- |
* | "Choose {name}" |
*
* @param {Domains_Choose_NameInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_choose_name = /** @type {((inputs: Domains_Choose_NameInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_Choose_NameInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_choose_name(inputs)
	return en_domains_choose_name(inputs)
});