/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Related_EmptyInputs */

const en_records_related_empty = /** @type {(inputs: Records_Related_EmptyInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No related records yet.`)
};

const de_records_related_empty = /** @type {(inputs: Records_Related_EmptyInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Noch keine verknüpften Einträge.`)
};

/**
* | output |
* | --- |
* | "No related records yet." |
*
* @param {Records_Related_EmptyInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_related_empty = /** @type {((inputs?: Records_Related_EmptyInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Related_EmptyInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_related_empty(inputs)
	return en_records_related_empty(inputs)
});