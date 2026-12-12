/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Org_EmptyInputs */

const en_org_empty = /** @type {(inputs: Org_EmptyInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No one is in the org chart yet.`)
};

const de_org_empty = /** @type {(inputs: Org_EmptyInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Noch niemand im Organigramm.`)
};

/**
* | output |
* | --- |
* | "No one is in the org chart yet." |
*
* @param {Org_EmptyInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const org_empty = /** @type {((inputs?: Org_EmptyInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Org_EmptyInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_org_empty(inputs)
	return en_org_empty(inputs)
});