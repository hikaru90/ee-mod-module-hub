/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ handle: NonNullable<unknown> }} Coworkers_Mention_CopyInputs */

const en_coworkers_mention_copy = /** @type {(inputs: Coworkers_Mention_CopyInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Copy ${i?.handle}`)
};

const de_coworkers_mention_copy = /** @type {(inputs: Coworkers_Mention_CopyInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.handle} kopieren`)
};

/**
* | output |
* | --- |
* | "Copy {handle}" |
*
* @param {Coworkers_Mention_CopyInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const coworkers_mention_copy = /** @type {((inputs: Coworkers_Mention_CopyInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Coworkers_Mention_CopyInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_coworkers_mention_copy(inputs)
	return en_coworkers_mention_copy(inputs)
});