/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ markup: NonNullable<unknown>, rate: NonNullable<unknown>, day: NonNullable<unknown> }} Ai_Usage_Billing_LineInputs */

const en_ai_usage_billing_line = /** @type {(inputs: Ai_Usage_Billing_LineInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Invoiced in EUR: provider cost × ${i?.markup}, at 1 USD = ${i?.rate} EUR (rate of ${i?.day}).`)
};

const de_ai_usage_billing_line = /** @type {(inputs: Ai_Usage_Billing_LineInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`In EUR berechnet: Anbieterkosten × ${i?.markup}, bei 1 USD = ${i?.rate} EUR (Kurs vom ${i?.day}).`)
};

/**
* | output |
* | --- |
* | "Invoiced in EUR: provider cost × {markup}, at 1 USD = {rate} EUR (rate of {day})." |
*
* @param {Ai_Usage_Billing_LineInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const ai_usage_billing_line = /** @type {((inputs: Ai_Usage_Billing_LineInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ai_Usage_Billing_LineInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_ai_usage_billing_line(inputs)
	return en_ai_usage_billing_line(inputs)
});