/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Email_Dns_Status_PendingInputs */

const en_email_dns_status_pending = /** @type {(inputs: Email_Dns_Status_PendingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Waiting for DNS`)
};

const de_email_dns_status_pending = /** @type {(inputs: Email_Dns_Status_PendingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Warte auf DNS`)
};

/**
* | output |
* | --- |
* | "Waiting for DNS" |
*
* @param {Email_Dns_Status_PendingInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const email_dns_status_pending = /** @type {((inputs?: Email_Dns_Status_PendingInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Dns_Status_PendingInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_email_dns_status_pending(inputs)
	return en_email_dns_status_pending(inputs)
});