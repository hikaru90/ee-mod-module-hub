/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_EmptyInputs */

const en_records_empty = /** @type {(inputs: Records_EmptyInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No records match this view.`)
};

const de_records_empty = /** @type {(inputs: Records_EmptyInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Keine Einträge passen zu dieser Ansicht.`)
};

/**
* | output |
* | --- |
* | "No records match this view." |
*
* @param {Records_EmptyInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_empty = /** @type {((inputs?: Records_EmptyInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_EmptyInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_empty(inputs)
	return en_records_empty(inputs)
});