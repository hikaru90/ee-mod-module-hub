/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ domain: NonNullable<unknown> }} Email_Dns_Purpose_Inbound_MxInputs */

const en_email_dns_purpose_inbound_mx = /** @type {(inputs: Email_Dns_Purpose_Inbound_MxInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Receiving (MX) — sends all mail for ${i?.domain} to Amazon SES, which hands it to eigenEnterprise.`)
};

const de_email_dns_purpose_inbound_mx = /** @type {(inputs: Email_Dns_Purpose_Inbound_MxInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Empfang (MX) — schickt alle Mails für ${i?.domain} an Amazon SES, das sie an eigenEnterprise weitergibt.`)
};

/**
* | output |
* | --- |
* | "Receiving (MX) — sends all mail for {domain} to Amazon SES, which hands it to eigenEnterprise." |
*
* @param {Email_Dns_Purpose_Inbound_MxInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const email_dns_purpose_inbound_mx = /** @type {((inputs: Email_Dns_Purpose_Inbound_MxInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Dns_Purpose_Inbound_MxInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_email_dns_purpose_inbound_mx(inputs)
	return en_email_dns_purpose_inbound_mx(inputs)
});