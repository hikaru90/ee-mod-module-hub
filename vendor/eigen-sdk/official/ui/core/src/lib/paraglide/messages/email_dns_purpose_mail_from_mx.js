/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Email_Dns_Purpose_Mail_From_MxInputs */

const en_email_dns_purpose_mail_from_mx = /** @type {(inputs: Email_Dns_Purpose_Mail_From_MxInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Mail-from (MX) — bounces come back to Amazon through this subdomain.`)
};

const de_email_dns_purpose_mail_from_mx = /** @type {(inputs: Email_Dns_Purpose_Mail_From_MxInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Mail-from (MX) — Bounces kommen über diese Subdomain zu Amazon zurück.`)
};

/**
* | output |
* | --- |
* | "Mail-from (MX) — bounces come back to Amazon through this subdomain." |
*
* @param {Email_Dns_Purpose_Mail_From_MxInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const email_dns_purpose_mail_from_mx = /** @type {((inputs?: Email_Dns_Purpose_Mail_From_MxInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Dns_Purpose_Mail_From_MxInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_email_dns_purpose_mail_from_mx(inputs)
	return en_email_dns_purpose_mail_from_mx(inputs)
});