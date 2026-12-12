/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Domains_Step_RecordsInputs */

const en_domains_step_records = /** @type {(inputs: Domains_Step_RecordsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`DNS and email records`)
};

const de_domains_step_records = /** @type {(inputs: Domains_Step_RecordsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`DNS- und E-Mail-Einträge`)
};

/**
* | output |
* | --- |
* | "DNS and email records" |
*
* @param {Domains_Step_RecordsInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_step_records = /** @type {((inputs?: Domains_Step_RecordsInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_Step_RecordsInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_step_records(inputs)
	return en_domains_step_records(inputs)
});