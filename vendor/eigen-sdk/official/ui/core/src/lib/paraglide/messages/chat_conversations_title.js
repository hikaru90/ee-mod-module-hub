/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Chat_Conversations_TitleInputs */

const en_chat_conversations_title = /** @type {(inputs: Chat_Conversations_TitleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Conversations`)
};

const de_chat_conversations_title = /** @type {(inputs: Chat_Conversations_TitleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Unterhaltungen`)
};

/**
* | output |
* | --- |
* | "Conversations" |
*
* @param {Chat_Conversations_TitleInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const chat_conversations_title = /** @type {((inputs?: Chat_Conversations_TitleInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Chat_Conversations_TitleInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_chat_conversations_title(inputs)
	return en_chat_conversations_title(inputs)
});