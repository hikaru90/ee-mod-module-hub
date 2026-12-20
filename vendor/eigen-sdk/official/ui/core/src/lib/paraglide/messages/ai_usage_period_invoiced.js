/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ period: NonNullable<unknown> }} Ai_Usage_Period_InvoicedInputs */

const en_ai_usage_period_invoiced = /** @type {(inputs: Ai_Usage_Period_InvoicedInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.period} (invoiced)`)
};

const de_ai_usage_period_invoiced = /** @type {(inputs: Ai_Usage_Period_InvoicedInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.period} (in Rechnung gestellt)`)
};

/**
* | output |
* | --- |
* | "{period} (invoiced)" |
*
* @param {Ai_Usage_Period_InvoicedInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const ai_usage_period_invoiced = /** @type {((inputs: Ai_Usage_Period_InvoicedInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ai_Usage_Period_InvoicedInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_ai_usage_period_invoiced(inputs)
	return en_ai_usage_period_invoiced(inputs)
});