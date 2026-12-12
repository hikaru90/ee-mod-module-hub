/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ui_Copy_Agent_BlockedInputs */

const en_ui_copy_agent_blocked = /** @type {(inputs: Ui_Copy_Agent_BlockedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`The browser blocked copying. Select the instructions below and copy them.`)
};

const de_ui_copy_agent_blocked = /** @type {(inputs: Ui_Copy_Agent_BlockedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Der Browser hat das Kopieren blockiert. Markier die Anleitung unten und kopier sie selbst.`)
};

/**
* | output |
* | --- |
* | "The browser blocked copying. Select the instructions below and copy them." |
*
* @param {Ui_Copy_Agent_BlockedInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const ui_copy_agent_blocked = /** @type {((inputs?: Ui_Copy_Agent_BlockedInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ui_Copy_Agent_BlockedInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_ui_copy_agent_blocked(inputs)
	return en_ui_copy_agent_blocked(inputs)
});