/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ title: NonNullable<unknown> }} Nav_Page_AboutInputs */

const en_nav_page_about = /** @type {(inputs: Nav_Page_AboutInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`About ${i?.title}`)
};

const de_nav_page_about = /** @type {(inputs: Nav_Page_AboutInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Über ${i?.title}`)
};

/**
* | output |
* | --- |
* | "About {title}" |
*
* @param {Nav_Page_AboutInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const nav_page_about = /** @type {((inputs: Nav_Page_AboutInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Nav_Page_AboutInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_nav_page_about(inputs)
	return en_nav_page_about(inputs)
});