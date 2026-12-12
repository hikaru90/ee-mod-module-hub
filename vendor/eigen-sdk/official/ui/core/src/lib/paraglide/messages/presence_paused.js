/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Presence_PausedInputs */

const en_presence_paused = /** @type {(inputs: Presence_PausedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Paused (switched off)`)
};

const de_presence_paused = /** @type {(inputs: Presence_PausedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pausiert (ausgeschaltet)`)
};

/**
* | output |
* | --- |
* | "Paused (switched off)" |
*
* @param {Presence_PausedInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const presence_paused = /** @type {((inputs?: Presence_PausedInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Presence_PausedInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_presence_paused(inputs)
	return en_presence_paused(inputs)
});