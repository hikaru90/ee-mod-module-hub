/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Email_Dns_Public_KeyInputs */

const en_email_dns_public_key = /** @type {(inputs: Email_Dns_Public_KeyInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`The public key you published with this DKIM key (Amazon doesn’t show it).`)
};

const de_email_dns_public_key = /** @type {(inputs: Email_Dns_Public_KeyInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Der öffentliche Schlüssel, den du mit diesem DKIM-Schlüssel veröffentlicht hast (Amazon zeigt ihn nicht).`)
};

/**
* | output |
* | --- |
* | "The public key you published with this DKIM key (Amazon doesn’t show it)." |
*
* @param {Email_Dns_Public_KeyInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const email_dns_public_key = /** @type {((inputs?: Email_Dns_Public_KeyInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Dns_Public_KeyInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_email_dns_public_key(inputs)
	return en_email_dns_public_key(inputs)
});