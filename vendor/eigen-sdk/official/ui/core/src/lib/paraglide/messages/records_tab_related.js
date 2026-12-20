/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Tab_RelatedInputs */

const en_records_tab_related = /** @type {(inputs: Records_Tab_RelatedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Related`)
};

const de_records_tab_related = /** @type {(inputs: Records_Tab_RelatedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Verknüpft`)
};

/**
* | output |
* | --- |
* | "Related" |
*
* @param {Records_Tab_RelatedInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_tab_related = /** @type {((inputs?: Records_Tab_RelatedInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Tab_RelatedInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_tab_related(inputs)
	return en_records_tab_related(inputs)
});