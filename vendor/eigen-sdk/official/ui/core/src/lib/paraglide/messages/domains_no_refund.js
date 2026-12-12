/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Domains_No_RefundInputs */

const en_domains_no_refund = /** @type {(inputs: Domains_No_RefundInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A registration can’t be refunded. If the registration itself fails, the charge is refunded in full.`)
};

const de_domains_no_refund = /** @type {(inputs: Domains_No_RefundInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Eine Registrierung kann nicht erstattet werden. Schlägt die Registrierung selbst fehl, wird der Betrag voll erstattet.`)
};

/**
* | output |
* | --- |
* | "A registration can’t be refunded. If the registration itself fails, the charge is refunded in full." |
*
* @param {Domains_No_RefundInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_no_refund = /** @type {((inputs?: Domains_No_RefundInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_No_RefundInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_no_refund(inputs)
	return en_domains_no_refund(inputs)
});