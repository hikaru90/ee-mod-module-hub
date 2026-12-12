/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Email_Dns_Status_Temporary_FailureInputs */

const en_email_dns_status_temporary_failure = /** @type {(inputs: Email_Dns_Status_Temporary_FailureInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Retrying`)
};

const de_email_dns_status_temporary_failure = /** @type {(inputs: Email_Dns_Status_Temporary_FailureInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Neuer Versuch`)
};

/**
* | output |
* | --- |
* | "Retrying" |
*
* @param {Email_Dns_Status_Temporary_FailureInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const email_dns_status_temporary_failure = /** @type {((inputs?: Email_Dns_Status_Temporary_FailureInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Dns_Status_Temporary_FailureInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_email_dns_status_temporary_failure(inputs)
	return en_email_dns_status_temporary_failure(inputs)
});