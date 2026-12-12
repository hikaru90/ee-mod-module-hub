/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Presence_DndInputs */

const en_presence_dnd = /** @type {(inputs: Presence_DndInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Do not disturb`)
};

const de_presence_dnd = /** @type {(inputs: Presence_DndInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nicht stören`)
};

/**
* | output |
* | --- |
* | "Do not disturb" |
*
* @param {Presence_DndInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const presence_dnd = /** @type {((inputs?: Presence_DndInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Presence_DndInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_presence_dnd(inputs)
	return en_presence_dnd(inputs)
});