/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Org_View_Toggle_LabelInputs */

const en_org_view_toggle_label = /** @type {(inputs: Org_View_Toggle_LabelInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Org chart view`)
};

const de_org_view_toggle_label = /** @type {(inputs: Org_View_Toggle_LabelInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Organigramm-Ansicht`)
};

/**
* | output |
* | --- |
* | "Org chart view" |
*
* @param {Org_View_Toggle_LabelInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const org_view_toggle_label = /** @type {((inputs?: Org_View_Toggle_LabelInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Org_View_Toggle_LabelInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_org_view_toggle_label(inputs)
	return en_org_view_toggle_label(inputs)
});