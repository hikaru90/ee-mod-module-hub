/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Website_Tab_AppsInputs */

const en_website_tab_apps = /** @type {(inputs: Website_Tab_AppsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Apps`)
};

const de_website_tab_apps = /** @type {(inputs: Website_Tab_AppsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Apps`)
};

/**
* | output |
* | --- |
* | "Apps" |
*
* @param {Website_Tab_AppsInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const website_tab_apps = /** @type {((inputs?: Website_Tab_AppsInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Website_Tab_AppsInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_website_tab_apps(inputs)
	return en_website_tab_apps(inputs)
});