/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Email_Inbox_Recipient_ContactInputs */

const en_email_inbox_recipient_contact = /** @type {(inputs: Email_Inbox_Recipient_ContactInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Contact`)
};

const de_email_inbox_recipient_contact = /** @type {(inputs: Email_Inbox_Recipient_ContactInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Kontakt`)
};

/**
* | output |
* | --- |
* | "Contact" |
*
* @param {Email_Inbox_Recipient_ContactInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const email_inbox_recipient_contact = /** @type {((inputs?: Email_Inbox_Recipient_ContactInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Inbox_Recipient_ContactInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_email_inbox_recipient_contact(inputs)
	return en_email_inbox_recipient_contact(inputs)
});