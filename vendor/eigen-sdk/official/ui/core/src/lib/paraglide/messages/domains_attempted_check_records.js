/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ domain: NonNullable<unknown> }} Domains_Attempted_Check_RecordsInputs */

const en_domains_attempted_check_records = /** @type {(inputs: Domains_Attempted_Check_RecordsInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Checking the DNS records of ${i?.domain}`)
};

const de_domains_attempted_check_records = /** @type {(inputs: Domains_Attempted_Check_RecordsInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Die DNS-Einträge von ${i?.domain} prüfen`)
};

/**
* | output |
* | --- |
* | "Checking the DNS records of {domain}" |
*
* @param {Domains_Attempted_Check_RecordsInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_attempted_check_records = /** @type {((inputs: Domains_Attempted_Check_RecordsInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_Attempted_Check_RecordsInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_attempted_check_records(inputs)
	return en_domains_attempted_check_records(inputs)
});