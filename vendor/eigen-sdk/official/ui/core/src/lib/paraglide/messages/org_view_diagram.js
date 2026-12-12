/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Org_View_DiagramInputs */

const en_org_view_diagram = /** @type {(inputs: Org_View_DiagramInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Diagram`)
};

const de_org_view_diagram = /** @type {(inputs: Org_View_DiagramInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Diagramm`)
};

/**
* | output |
* | --- |
* | "Diagram" |
*
* @param {Org_View_DiagramInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const org_view_diagram = /** @type {((inputs?: Org_View_DiagramInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Org_View_DiagramInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_org_view_diagram(inputs)
	return en_org_view_diagram(inputs)
});