/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_HighlightsInputs */

const en_records_highlights = /** @type {(inputs: Records_HighlightsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Highlights`)
};

const de_records_highlights = /** @type {(inputs: Records_HighlightsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Auf einen Blick`)
};

/**
* | output |
* | --- |
* | "Highlights" |
*
* @param {Records_HighlightsInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_highlights = /** @type {((inputs?: Records_HighlightsInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_HighlightsInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_highlights(inputs)
	return en_records_highlights(inputs)
});