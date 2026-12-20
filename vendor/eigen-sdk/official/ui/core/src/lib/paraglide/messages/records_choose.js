/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_ChooseInputs */

const en_records_choose = /** @type {(inputs: Records_ChooseInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Choose…`)
};

const de_records_choose = /** @type {(inputs: Records_ChooseInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Auswählen…`)
};

/**
* | output |
* | --- |
* | "Choose…" |
*
* @param {Records_ChooseInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_choose = /** @type {((inputs?: Records_ChooseInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_ChooseInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_choose(inputs)
	return en_records_choose(inputs)
});