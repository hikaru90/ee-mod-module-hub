/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_ViewsInputs */

const en_records_views = /** @type {(inputs: Records_ViewsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Views`)
};

const de_records_views = /** @type {(inputs: Records_ViewsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ansichten`)
};

/**
* | output |
* | --- |
* | "Views" |
*
* @param {Records_ViewsInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_views = /** @type {((inputs?: Records_ViewsInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_ViewsInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_views(inputs)
	return en_records_views(inputs)
});