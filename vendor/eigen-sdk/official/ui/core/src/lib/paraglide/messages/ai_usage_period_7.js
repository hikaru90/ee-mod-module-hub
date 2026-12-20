/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ai_Usage_Period_7Inputs */

const en_ai_usage_period_7 = /** @type {(inputs: Ai_Usage_Period_7Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Last 7 days`)
};

const de_ai_usage_period_7 = /** @type {(inputs: Ai_Usage_Period_7Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Letzte 7 Tage`)
};

/**
* | output |
* | --- |
* | "Last 7 days" |
*
* @param {Ai_Usage_Period_7Inputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const ai_usage_period_7 = /** @type {((inputs?: Ai_Usage_Period_7Inputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ai_Usage_Period_7Inputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_ai_usage_period_7(inputs)
	return en_ai_usage_period_7(inputs)
});