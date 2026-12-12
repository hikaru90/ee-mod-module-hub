/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown>, price: NonNullable<unknown> }} Domains_Price_ChangedInputs */

const en_domains_price_changed = /** @type {(inputs: Domains_Price_ChangedInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`The price of ${i?.name} changed to ${i?.price} a year. Buy it at the new price?`)
};

const de_domains_price_changed = /** @type {(inputs: Domains_Price_ChangedInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Der Preis von ${i?.name} hat sich auf ${i?.price} pro Jahr geändert. Zum neuen Preis kaufen?`)
};

/**
* | output |
* | --- |
* | "The price of {name} changed to {price} a year. Buy it at the new price?" |
*
* @param {Domains_Price_ChangedInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_price_changed = /** @type {((inputs: Domains_Price_ChangedInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_Price_ChangedInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_price_changed(inputs)
	return en_domains_price_changed(inputs)
});