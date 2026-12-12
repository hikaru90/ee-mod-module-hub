/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Email_Dns_Purpose_SpfInputs */

const en_email_dns_purpose_spf = /** @type {(inputs: Email_Dns_Purpose_SpfInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`SPF — allows Amazon SES to send for your mail-from address.`)
};

const de_email_dns_purpose_spf = /** @type {(inputs: Email_Dns_Purpose_SpfInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`SPF — erlaubt Amazon SES, für deine Mail-from-Adresse zu senden.`)
};

/**
* | output |
* | --- |
* | "SPF — allows Amazon SES to send for your mail-from address." |
*
* @param {Email_Dns_Purpose_SpfInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const email_dns_purpose_spf = /** @type {((inputs?: Email_Dns_Purpose_SpfInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Dns_Purpose_SpfInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_email_dns_purpose_spf(inputs)
	return en_email_dns_purpose_spf(inputs)
});