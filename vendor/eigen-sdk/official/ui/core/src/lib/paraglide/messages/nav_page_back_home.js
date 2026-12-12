/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Nav_Page_Back_HomeInputs */

const en_nav_page_back_home = /** @type {(inputs: Nav_Page_Back_HomeInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`← Back to home`)
};

const de_nav_page_back_home = /** @type {(inputs: Nav_Page_Back_HomeInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`← Zurück zur Startseite`)
};

/**
* | output |
* | --- |
* | "← Back to home" |
*
* @param {Nav_Page_Back_HomeInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const nav_page_back_home = /** @type {((inputs?: Nav_Page_Back_HomeInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Nav_Page_Back_HomeInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_nav_page_back_home(inputs)
	return en_nav_page_back_home(inputs)
});