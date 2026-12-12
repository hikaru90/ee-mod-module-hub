/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ price: NonNullable<unknown> }} Domains_Buy_ForInputs */

const en_domains_buy_for = /** @type {(inputs: Domains_Buy_ForInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Buy for ${i?.price} / year`)
};

const de_domains_buy_for = /** @type {(inputs: Domains_Buy_ForInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Für ${i?.price} / Jahr kaufen`)
};

/**
* | output |
* | --- |
* | "Buy for {price} / year" |
*
* @param {Domains_Buy_ForInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_buy_for = /** @type {((inputs: Domains_Buy_ForInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_Buy_ForInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_buy_for(inputs)
	return en_domains_buy_for(inputs)
});