/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_View_NameInputs */

const en_records_view_name = /** @type {(inputs: Records_View_NameInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`View name`)
};

const de_records_view_name = /** @type {(inputs: Records_View_NameInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Name der Ansicht`)
};

/**
* | output |
* | --- |
* | "View name" |
*
* @param {Records_View_NameInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_view_name = /** @type {((inputs?: Records_View_NameInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_View_NameInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_view_name(inputs)
	return en_records_view_name(inputs)
});