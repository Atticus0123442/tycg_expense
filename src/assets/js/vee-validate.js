import { defineRule } from 'vee-validate';
import { required } from '@vee-validate/rules';
import { localize, setLocale } from '@vee-validate/i18n';
import zhTW from '@vee-validate/i18n/dist/locale/zh_TW.json';

// 必填
defineRule('required', required);

configure({ generateMessage: localize({ zh_TW: zhTW }) });
setLocale('zh_TW');
