import {createApp} from 'vue';
import './style.css';
import App from './App.vue';
import {createPinia} from "pinia";
import PrimeVue from 'primevue/config';
import PrimeTheme from "@primeuix/themes/aura";
import ToastService from 'primevue/toastservice';
import DialogService from 'primevue/dialogservice';
import mainrouter from "./router/mainrouter.js";
import {i18n} from "../src/langs/i18n";

const app = createApp(App);
app.use(i18n);

const pinia = createPinia();
app.use(pinia);

const options = {
    theme: {
        preset: PrimeTheme,
        options: {
            prefix: 'p',
            darkModeSelector: 'system',
            cssLayer: false
        }
    },
    unstyled: false, // 使用主题(false),不使用主题(true)
};
app.use(PrimeVue, options);

app.use(ToastService);

app.use(DialogService);

app.use(mainrouter);
/*-------------------------------------*/
app.mount('#app');
