/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ price: NonNullable<unknown> }} Domains_Renews_YearlyInputs */

const en_domains_renews_yearly = /** @type {(inputs: Domains_Renews_YearlyInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`It renews every year at ${i?.price}, charged to the same card.`)
};

const de_domains_renews_yearly = /** @type {(inputs: Domains_Renews_YearlyInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Sie verlängert sich jedes Jahr für ${i?.price}, abgebucht von derselben Karte.`)
};

/**
* | output |
* | --- |
* | "It renews every year at {price}, charged to the same card." |
*
* @param {Domains_Renews_YearlyInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_renews_yearly = /** @type {((inputs: Domains_Renews_YearlyInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_Renews_YearlyInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_renews_yearly(inputs)
	return en_domains_renews_yearly(inputs)
});