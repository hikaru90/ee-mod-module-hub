/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Email_Dns_Status_Not_StartedInputs */

const en_email_dns_status_not_started = /** @type {(inputs: Email_Dns_Status_Not_StartedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Not found yet`)
};

const de_email_dns_status_not_started = /** @type {(inputs: Email_Dns_Status_Not_StartedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Noch nicht gefunden`)
};

/**
* | output |
* | --- |
* | "Not found yet" |
*
* @param {Email_Dns_Status_Not_StartedInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const email_dns_status_not_started = /** @type {((inputs?: Email_Dns_Status_Not_StartedInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Dns_Status_Not_StartedInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_email_dns_status_not_started(inputs)
	return en_email_dns_status_not_started(inputs)
});