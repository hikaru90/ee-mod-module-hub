/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ domain: NonNullable<unknown> }} Domains_Connect_Add_RecordsInputs */

const en_domains_connect_add_records = /** @type {(inputs: Domains_Connect_Add_RecordsInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Add these records where you manage ${i?.domain}’s DNS (where you bought it, or Cloudflare, Route 53 …). They are checked again every few minutes; DNS changes can take a few hours to appear.`)
};

const de_domains_connect_add_records = /** @type {(inputs: Domains_Connect_Add_RecordsInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Trag diese Einträge dort ein, wo du das DNS von ${i?.domain} verwaltest (wo du sie gekauft hast, oder Cloudflare, Route 53 …). Sie werden alle paar Minuten erneut geprüft; DNS-Änderungen können ein paar Stunden brauchen.`)
};

/**
* | output |
* | --- |
* | "Add these records where you manage {domain}’s DNS (where you bought it, or Cloudflare, Route 53 …). They are checked again every few minutes; DNS changes can..." |
*
* @param {Domains_Connect_Add_RecordsInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_connect_add_records = /** @type {((inputs: Domains_Connect_Add_RecordsInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_Connect_Add_RecordsInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_connect_add_records(inputs)
	return en_domains_connect_add_records(inputs)
});