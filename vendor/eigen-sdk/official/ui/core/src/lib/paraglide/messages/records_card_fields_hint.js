/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Card_Fields_HintInputs */

const en_records_card_fields_hint = /** @type {(inputs: Records_Card_Fields_HintInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Cards show the first three fields.`)
};

const de_records_card_fields_hint = /** @type {(inputs: Records_Card_Fields_HintInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Karten zeigen die ersten drei Felder.`)
};

/**
* | output |
* | --- |
* | "Cards show the first three fields." |
*
* @param {Records_Card_Fields_HintInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_card_fields_hint = /** @type {((inputs?: Records_Card_Fields_HintInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Card_Fields_HintInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_card_fields_hint(inputs)
	return en_records_card_fields_hint(inputs)
});