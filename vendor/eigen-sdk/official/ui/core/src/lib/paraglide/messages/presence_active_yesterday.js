/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Presence_Active_YesterdayInputs */

const en_presence_active_yesterday = /** @type {(inputs: Presence_Active_YesterdayInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Active yesterday`)
};

const de_presence_active_yesterday = /** @type {(inputs: Presence_Active_YesterdayInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Gestern aktiv`)
};

/**
* | output |
* | --- |
* | "Active yesterday" |
*
* @param {Presence_Active_YesterdayInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const presence_active_yesterday = /** @type {((inputs?: Presence_Active_YesterdayInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Presence_Active_YesterdayInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_presence_active_yesterday(inputs)
	return en_presence_active_yesterday(inputs)
});