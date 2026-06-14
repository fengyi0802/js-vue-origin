import {createI18n} from "vue-i18n";

import enUS from "../en/en-US.json";
import zhCN from "../zh/zh-CN.json";


const languages = [
    { label: "中文-简体", value: "zh-CN"},
    { label: "English",  value: "en-US"},
];

const legacy = false;
const locale = navigator.language;
const fallbackLocale = languages[1].value;
const messages = {
    "zh-CN": zhCN,
    "en-US": enUS,
};


const options = {
    legacy: legacy,
    locale: locale,
    messages: messages,
    fallbackLocale: fallbackLocale
};

const i18n = createI18n(options);

export {i18n, languages};