/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Pwa_Banner_Install_First_TitleInputs */

const en_pwa_banner_install_first_title = /** @type {(inputs: Pwa_Banner_Install_First_TitleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Install the app for notifications`)
};

const de_pwa_banner_install_first_title = /** @type {(inputs: Pwa_Banner_Install_First_TitleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Installiere die App für Benachrichtigungen`)
};

/**
* | output |
* | --- |
* | "Install the app for notifications" |
*
* @param {Pwa_Banner_Install_First_TitleInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const pwa_banner_install_first_title = /** @type {((inputs?: Pwa_Banner_Install_First_TitleInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Pwa_Banner_Install_First_TitleInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_pwa_banner_install_first_title(inputs)
	return en_pwa_banner_install_first_title(inputs)
});