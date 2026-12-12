/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown> }} Domains_Progress_Not_FoundInputs */

const en_domains_progress_not_found = /** @type {(inputs: Domains_Progress_Not_FoundInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.name} is not in the company’s domains (yet). Try again in a moment.`)
};

const de_domains_progress_not_found = /** @type {(inputs: Domains_Progress_Not_FoundInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.name} ist (noch) nicht unter den Domains der Firma. Versuch es gleich noch mal.`)
};

/**
* | output |
* | --- |
* | "{name} is not in the company’s domains (yet). Try again in a moment." |
*
* @param {Domains_Progress_Not_FoundInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_progress_not_found = /** @type {((inputs: Domains_Progress_Not_FoundInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_Progress_Not_FoundInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_progress_not_found(inputs)
	return en_domains_progress_not_found(inputs)
});