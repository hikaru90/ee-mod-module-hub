/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Email_Dns_Purpose_DkimInputs */

const en_email_dns_purpose_dkim = /** @type {(inputs: Email_Dns_Purpose_DkimInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`DKIM — signs every mail so inboxes know it really comes from you.`)
};

const de_email_dns_purpose_dkim = /** @type {(inputs: Email_Dns_Purpose_DkimInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`DKIM — signiert jede Mail, damit Posteingänge wissen, dass sie wirklich von dir kommt.`)
};

/**
* | output |
* | --- |
* | "DKIM — signs every mail so inboxes know it really comes from you." |
*
* @param {Email_Dns_Purpose_DkimInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const email_dns_purpose_dkim = /** @type {((inputs?: Email_Dns_Purpose_DkimInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Dns_Purpose_DkimInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_email_dns_purpose_dkim(inputs)
	return en_email_dns_purpose_dkim(inputs)
});