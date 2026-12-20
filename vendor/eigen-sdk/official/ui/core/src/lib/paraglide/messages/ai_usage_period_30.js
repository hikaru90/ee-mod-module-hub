/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ai_Usage_Period_30Inputs */

const en_ai_usage_period_30 = /** @type {(inputs: Ai_Usage_Period_30Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Last 30 days`)
};

const de_ai_usage_period_30 = /** @type {(inputs: Ai_Usage_Period_30Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Letzte 30 Tage`)
};

/**
* | output |
* | --- |
* | "Last 30 days" |
*
* @param {Ai_Usage_Period_30Inputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const ai_usage_period_30 = /** @type {((inputs?: Ai_Usage_Period_30Inputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ai_Usage_Period_30Inputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_ai_usage_period_30(inputs)
	return en_ai_usage_period_30(inputs)
});