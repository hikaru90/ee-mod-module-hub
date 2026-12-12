/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ price: NonNullable<unknown> }} Domains_Charged_NowInputs */

const en_domains_charged_now = /** @type {(inputs: Domains_Charged_NowInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.price} is charged now to the company’s card.`)
};

const de_domains_charged_now = /** @type {(inputs: Domains_Charged_NowInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.price} werden jetzt von der Karte der Firma abgebucht.`)
};

/**
* | output |
* | --- |
* | "{price} is charged now to the company’s card." |
*
* @param {Domains_Charged_NowInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_charged_now = /** @type {((inputs: Domains_Charged_NowInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_Charged_NowInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_charged_now(inputs)
	return en_domains_charged_now(inputs)
});