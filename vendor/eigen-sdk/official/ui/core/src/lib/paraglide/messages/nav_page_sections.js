/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ title: NonNullable<unknown> }} Nav_Page_SectionsInputs */

const en_nav_page_sections = /** @type {(inputs: Nav_Page_SectionsInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.title} sections`)
};

const de_nav_page_sections = /** @type {(inputs: Nav_Page_SectionsInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Bereiche: ${i?.title}`)
};

/**
* | output |
* | --- |
* | "{title} sections" |
*
* @param {Nav_Page_SectionsInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const nav_page_sections = /** @type {((inputs: Nav_Page_SectionsInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Nav_Page_SectionsInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_nav_page_sections(inputs)
	return en_nav_page_sections(inputs)
});