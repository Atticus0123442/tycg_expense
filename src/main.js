import { createApp } from 'vue';
import { createPinia } from 'pinia';

import './assets/styles/style.css';

import App from './App.vue';
import router from './router/router';

import { library } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { fas } from '@fortawesome/free-solid-svg-icons';

const pinia = createPinia();
const app = createApp(App);

library.add(fas);



app.use(router);
app.use(pinia);
app.component('font-awesome-icon', FontAwesomeIcon);
app.mount('#app');
