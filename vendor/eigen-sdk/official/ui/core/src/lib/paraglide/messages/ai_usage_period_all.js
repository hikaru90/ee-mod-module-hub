/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ai_Usage_Period_AllInputs */

const en_ai_usage_period_all = /** @type {(inputs: Ai_Usage_Period_AllInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`All time`)
};

const de_ai_usage_period_all = /** @type {(inputs: Ai_Usage_Period_AllInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Gesamter Zeitraum`)
};

/**
* | output |
* | --- |
* | "All time" |
*
* @param {Ai_Usage_Period_AllInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const ai_usage_period_all = /** @type {((inputs?: Ai_Usage_Period_AllInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ai_Usage_Period_AllInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_ai_usage_period_all(inputs)
	return en_ai_usage_period_all(inputs)
});