/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Email_Inbox_Recipient_MemberInputs */

const en_email_inbox_recipient_member = /** @type {(inputs: Email_Inbox_Recipient_MemberInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Team`)
};

const de_email_inbox_recipient_member = /** @type {(inputs: Email_Inbox_Recipient_MemberInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Team`)
};

/**
* | output |
* | --- |
* | "Team" |
*
* @param {Email_Inbox_Recipient_MemberInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const email_inbox_recipient_member = /** @type {((inputs?: Email_Inbox_Recipient_MemberInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Inbox_Recipient_MemberInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_email_inbox_recipient_member(inputs)
	return en_email_inbox_recipient_member(inputs)
});