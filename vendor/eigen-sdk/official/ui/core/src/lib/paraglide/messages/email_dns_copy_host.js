/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ purpose: NonNullable<unknown> }} Email_Dns_Copy_HostInputs */

const en_email_dns_copy_host = /** @type {(inputs: Email_Dns_Copy_HostInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Copy host of the ${i?.purpose} record`)
};

const de_email_dns_copy_host = /** @type {(inputs: Email_Dns_Copy_HostInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Host des ${i?.purpose}-Eintrags kopieren`)
};

/**
* | output |
* | --- |
* | "Copy host of the {purpose} record" |
*
* @param {Email_Dns_Copy_HostInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const email_dns_copy_host = /** @type {((inputs: Email_Dns_Copy_HostInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Dns_Copy_HostInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_email_dns_copy_host(inputs)
	return en_email_dns_copy_host(inputs)
});