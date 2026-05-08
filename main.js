import { createSSRApp } from "vue";
import * as Pinia from "pinia";
import App from "./App.vue";
import CustomNavBar from "./components/custom-nav-bar/custom-nav-bar.vue";

export function createApp() {
  const app = createSSRApp(App);
  const store = Pinia.createPinia();

  app.use(store);
  app.component('CustomNavBar', CustomNavBar);

  return {
    app,
    Pinia,
  };
}
