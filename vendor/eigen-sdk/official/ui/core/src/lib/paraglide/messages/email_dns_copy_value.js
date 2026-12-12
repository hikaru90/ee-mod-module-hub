/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ purpose: NonNullable<unknown> }} Email_Dns_Copy_ValueInputs */

const en_email_dns_copy_value = /** @type {(inputs: Email_Dns_Copy_ValueInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Copy value of the ${i?.purpose} record`)
};

const de_email_dns_copy_value = /** @type {(inputs: Email_Dns_Copy_ValueInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Wert des ${i?.purpose}-Eintrags kopieren`)
};

/**
* | output |
* | --- |
* | "Copy value of the {purpose} record" |
*
* @param {Email_Dns_Copy_ValueInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const email_dns_copy_value = /** @type {((inputs: Email_Dns_Copy_ValueInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Dns_Copy_ValueInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_email_dns_copy_value(inputs)
	return en_email_dns_copy_value(inputs)
});