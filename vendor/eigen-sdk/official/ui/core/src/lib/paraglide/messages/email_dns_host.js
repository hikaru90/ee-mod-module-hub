/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Email_Dns_HostInputs */

const en_email_dns_host = /** @type {(inputs: Email_Dns_HostInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Host / name`)
};

const de_email_dns_host = /** @type {(inputs: Email_Dns_HostInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Host / Name`)
};

/**
* | output |
* | --- |
* | "Host / name" |
*
* @param {Email_Dns_HostInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const email_dns_host = /** @type {((inputs?: Email_Dns_HostInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Dns_HostInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_email_dns_host(inputs)
	return en_email_dns_host(inputs)
});