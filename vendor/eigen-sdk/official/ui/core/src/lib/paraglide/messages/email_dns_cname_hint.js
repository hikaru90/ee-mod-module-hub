/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Email_Dns_Cname_HintInputs */

const en_email_dns_cname_hint = /** @type {(inputs: Email_Dns_Cname_HintInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`CNAME records must point straight at Amazon: if your DNS provider can proxy them, turn that off (at Cloudflare: “DNS only”, the grey cloud).`)
};

const de_email_dns_cname_hint = /** @type {(inputs: Email_Dns_Cname_HintInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`CNAME-Einträge müssen direkt auf Amazon zeigen: Kann dein DNS-Anbieter sie proxyen, schalte das aus (bei Cloudflare: „DNS only“, die graue Wolke).`)
};

/**
* | output |
* | --- |
* | "CNAME records must point straight at Amazon: if your DNS provider can proxy them, turn that off (at Cloudflare: “DNS only”, the grey cloud)." |
*
* @param {Email_Dns_Cname_HintInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const email_dns_cname_hint = /** @type {((inputs?: Email_Dns_Cname_HintInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Dns_Cname_HintInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_email_dns_cname_hint(inputs)
	return en_email_dns_cname_hint(inputs)
});