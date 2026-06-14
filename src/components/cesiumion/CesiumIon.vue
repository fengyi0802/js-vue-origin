<script setup>
import {useI18n} from "vue-i18n";
import {onMounted, ref, shallowRef} from "vue";
import {useToast} from "primevue/usetoast";
import InputText from "primevue/inputtext";
import Dialog from "primevue/dialog";

import Cesiumbegin from "./js/cesiumbegin.js";
import LayerProvider from "../layerprovider/LayerProvider.vue";
import {useMainStore} from "../../stores/mainstore.js";
/*-----------------------------------------------------------------------*/
const props = defineProps({
  registerToStore: {
    type: Boolean,
    required: false,
    default: true,
  },
});
/*-----------------------------------------------------------------------*/
const viewer = shallowRef(null);
const cesium_container = ref("");
const {t} = useI18n();
const toast = useToast();
const mainstore = useMainStore();
const {setViewer} = mainstore;
const visible = ref(false);
/*-----------------------------------------------------------------------*/
// function change() {
//   if (viewer.value != null) {
//     console.log("now = ", viewer.value.scene.mode);
//     if (viewer.value.scene.mode === 3) {
//       viewer.value.scene.morphTo2D(2);
//     } else {
//       viewer.value.scene.morphTo3D(2);
//     }
//     console.log("after = ", viewer.value.scene.mode);
//   }
// }
/*-----------------------------------------------------------------------*/
const show = () => {
  // toast.add({
  //   severity: "info",
  //   summary: "Info",
  //   detail: "Message Content",
  //   // life: 3000,
  // });

  visible.value = true;
};

onMounted(() => {
  viewer.value = Cesiumbegin.ning(cesium_container.value);
  if (viewer.value) {
    if (props.registerToStore) {
      setViewer(viewer.value);
    }
    console.log("CesiumVue mounted.");
  } else {
    console.log("CesiumVue failed.", props);
  }
});
</script>

<template>
  <section ref="cesium_container">
    <header class="absolute top-0 left-1/2 -translate-x-1/2 text-blue-500 text-1xl sm:text-2xl z-20">
      <i class="pi pi-arrow-left mt-2 sm:text-2xl! text-1xl!"></i>&nbsp;
      <span class="z-20 select-none" @click="show()">{{ t("cesiumion.title") }}</span>&nbsp;
      <i class="pi pi-arrow-right sm:text-2xl! text-1xl!"></i>
    </header>

    <Dialog v-model:visible="visible" modal header="Edit Profile" class="w-96">
      <span class="text-surface-500 dark:text-surface-400 block mb-8">Update your information.</span>
      <div class="flex items-center gap-4 mb-4">
        <label for="username" class="font-semibold w-24">Username</label>
        <InputText id="username" class="flex-auto" autocomplete="off" />
      </div>
      <div class="flex items-center gap-4 mb-8">
        <label for="email" class="font-semibold w-24">Email</label>
        <InputText id="email" class="flex-auto" autocomplete="off" />
      </div>
      <div class="flex justify-end gap-2">
        <Button type="button" label="Cancel" severity="secondary" @click="visible = false"></Button>
        <Button type="button" label="Save" @click="visible = false"></Button>
      </div>
    </Dialog>

    <LayerProvider :viewer="viewer" />
  </section>
</template>

<style>
.cesium-viewer-toolbar {
  display: none;
}

.cesium-viewer .cesium-widget-credits {
  display: none;
}
</style>
