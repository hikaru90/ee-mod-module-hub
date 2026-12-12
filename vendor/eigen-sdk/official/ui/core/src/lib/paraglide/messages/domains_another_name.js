/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Domains_Another_NameInputs */

const en_domains_another_name = /** @type {(inputs: Domains_Another_NameInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`← Another name`)
};

const de_domains_another_name = /** @type {(inputs: Domains_Another_NameInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`← Anderer Name`)
};

/**
* | output |
* | --- |
* | "← Another name" |
*
* @param {Domains_Another_NameInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_another_name = /** @type {((inputs?: Domains_Another_NameInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_Another_NameInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_another_name(inputs)
	return en_domains_another_name(inputs)
});