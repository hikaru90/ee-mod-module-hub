/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ai_Usage_Period_90Inputs */

const en_ai_usage_period_90 = /** @type {(inputs: Ai_Usage_Period_90Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Last 90 days`)
};

const de_ai_usage_period_90 = /** @type {(inputs: Ai_Usage_Period_90Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Letzte 90 Tage`)
};

/**
* | output |
* | --- |
* | "Last 90 days" |
*
* @param {Ai_Usage_Period_90Inputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const ai_usage_period_90 = /** @type {((inputs?: Ai_Usage_Period_90Inputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ai_Usage_Period_90Inputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_ai_usage_period_90(inputs)
	return en_ai_usage_period_90(inputs)
});