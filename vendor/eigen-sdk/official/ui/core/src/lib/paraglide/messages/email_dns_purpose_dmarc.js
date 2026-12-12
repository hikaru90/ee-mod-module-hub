/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Email_Dns_Purpose_DmarcInputs */

const en_email_dns_purpose_dmarc = /** @type {(inputs: Email_Dns_Purpose_DmarcInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`DMARC (recommended) — tells inboxes what to do with mail that fails the checks. Keep only one DMARC record: if the domain already has one, leave that one instead of adding this.`)
};

const de_email_dns_purpose_dmarc = /** @type {(inputs: Email_Dns_Purpose_DmarcInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`DMARC (empfohlen) — sagt Posteingängen, was mit Mails passiert, die die Prüfungen nicht bestehen. Behalte nur einen DMARC-Eintrag: Hat die Domain schon einen, lass ihn stehen, statt diesen hinzuzufügen.`)
};

/**
* | output |
* | --- |
* | "DMARC (recommended) — tells inboxes what to do with mail that fails the checks. Keep only one DMARC record: if the domain already has one, leave that one ins..." |
*
* @param {Email_Dns_Purpose_DmarcInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const email_dns_purpose_dmarc = /** @type {((inputs?: Email_Dns_Purpose_DmarcInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Dns_Purpose_DmarcInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_email_dns_purpose_dmarc(inputs)
	return en_email_dns_purpose_dmarc(inputs)
});