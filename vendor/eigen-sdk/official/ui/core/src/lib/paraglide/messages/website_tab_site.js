/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Website_Tab_SiteInputs */

const en_website_tab_site = /** @type {(inputs: Website_Tab_SiteInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Site`)
};

const de_website_tab_site = /** @type {(inputs: Website_Tab_SiteInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Seite`)
};

/**
* | output |
* | --- |
* | "Site" |
*
* @param {Website_Tab_SiteInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const website_tab_site = /** @type {((inputs?: Website_Tab_SiteInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Website_Tab_SiteInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_website_tab_site(inputs)
	return en_website_tab_site(inputs)
});