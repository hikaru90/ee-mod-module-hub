/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Email_Inbox_Recipient_HistoryInputs */

const en_email_inbox_recipient_history = /** @type {(inputs: Email_Inbox_Recipient_HistoryInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Mailed before`)
};

const de_email_inbox_recipient_history = /** @type {(inputs: Email_Inbox_Recipient_HistoryInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Schon angeschrieben`)
};

/**
* | output |
* | --- |
* | "Mailed before" |
*
* @param {Email_Inbox_Recipient_HistoryInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const email_inbox_recipient_history = /** @type {((inputs?: Email_Inbox_Recipient_HistoryInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Inbox_Recipient_HistoryInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_email_inbox_recipient_history(inputs)
	return en_email_inbox_recipient_history(inputs)
});