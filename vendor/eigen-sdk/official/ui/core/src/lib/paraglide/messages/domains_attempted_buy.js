/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown> }} Domains_Attempted_BuyInputs */

const en_domains_attempted_buy = /** @type {(inputs: Domains_Attempted_BuyInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Buying the domain ${i?.name}`)
};

const de_domains_attempted_buy = /** @type {(inputs: Domains_Attempted_BuyInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Die Domain ${i?.name} kaufen`)
};

/**
* | output |
* | --- |
* | "Buying the domain {name}" |
*
* @param {Domains_Attempted_BuyInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_attempted_buy = /** @type {((inputs: Domains_Attempted_BuyInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_Attempted_BuyInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_attempted_buy(inputs)
	return en_domains_attempted_buy(inputs)
});