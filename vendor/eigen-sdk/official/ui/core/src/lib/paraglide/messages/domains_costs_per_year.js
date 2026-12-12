/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ price: NonNullable<unknown> }} Domains_Costs_Per_YearInputs */

const en_domains_costs_per_year = /** @type {(inputs: Domains_Costs_Per_YearInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`costs ${i?.price} a year.`)
};

const de_domains_costs_per_year = /** @type {(inputs: Domains_Costs_Per_YearInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`kostet ${i?.price} pro Jahr.`)
};

/**
* | output |
* | --- |
* | "costs {price} a year." |
*
* @param {Domains_Costs_Per_YearInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_costs_per_year = /** @type {((inputs: Domains_Costs_Per_YearInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_Costs_Per_YearInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_costs_per_year(inputs)
	return en_domains_costs_per_year(inputs)
});