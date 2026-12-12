/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Brain_TitleInputs */

const en_brain_title = /** @type {(inputs: Brain_TitleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Company brain`)
};

const de_brain_title = /** @type {(inputs: Brain_TitleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Firmengehirn`)
};

/**
* | output |
* | --- |
* | "Company brain" |
*
* @param {Brain_TitleInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const brain_title = /** @type {((inputs?: Brain_TitleInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Brain_TitleInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_brain_title(inputs)
	return en_brain_title(inputs)
});