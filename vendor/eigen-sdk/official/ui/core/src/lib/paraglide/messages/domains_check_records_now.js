/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Domains_Check_Records_NowInputs */

const en_domains_check_records_now = /** @type {(inputs: Domains_Check_Records_NowInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Check the records now`)
};

const de_domains_check_records_now = /** @type {(inputs: Domains_Check_Records_NowInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Einträge jetzt prüfen`)
};

/**
* | output |
* | --- |
* | "Check the records now" |
*
* @param {Domains_Check_Records_NowInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_check_records_now = /** @type {((inputs?: Domains_Check_Records_NowInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_Check_Records_NowInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_check_records_now(inputs)
	return en_domains_check_records_now(inputs)
});