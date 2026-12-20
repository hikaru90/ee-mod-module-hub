/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Card_FieldsInputs */

const en_records_card_fields = /** @type {(inputs: Records_Card_FieldsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Card fields`)
};

const de_records_card_fields = /** @type {(inputs: Records_Card_FieldsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Kartenfelder`)
};

/**
* | output |
* | --- |
* | "Card fields" |
*
* @param {Records_Card_FieldsInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_card_fields = /** @type {((inputs?: Records_Card_FieldsInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Card_FieldsInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_card_fields(inputs)
	return en_records_card_fields(inputs)
});