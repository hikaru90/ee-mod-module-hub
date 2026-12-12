/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ui_Avatar_Unknown_PersonInputs */

const en_ui_avatar_unknown_person = /** @type {(inputs: Ui_Avatar_Unknown_PersonInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Unknown person`)
};

const de_ui_avatar_unknown_person = /** @type {(inputs: Ui_Avatar_Unknown_PersonInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Unbekannte Person`)
};

/**
* | output |
* | --- |
* | "Unknown person" |
*
* @param {Ui_Avatar_Unknown_PersonInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const ui_avatar_unknown_person = /** @type {((inputs?: Ui_Avatar_Unknown_PersonInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ui_Avatar_Unknown_PersonInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_ui_avatar_unknown_person(inputs)
	return en_ui_avatar_unknown_person(inputs)
});