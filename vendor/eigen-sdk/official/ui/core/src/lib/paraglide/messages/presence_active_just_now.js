/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Presence_Active_Just_NowInputs */

const en_presence_active_just_now = /** @type {(inputs: Presence_Active_Just_NowInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Active just now`)
};

const de_presence_active_just_now = /** @type {(inputs: Presence_Active_Just_NowInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Gerade eben aktiv`)
};

/**
* | output |
* | --- |
* | "Active just now" |
*
* @param {Presence_Active_Just_NowInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const presence_active_just_now = /** @type {((inputs?: Presence_Active_Just_NowInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Presence_Active_Just_NowInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_presence_active_just_now(inputs)
	return en_presence_active_just_now(inputs)
});