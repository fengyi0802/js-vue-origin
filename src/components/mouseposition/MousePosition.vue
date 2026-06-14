<script setup>
import {onBeforeUnmount, onMounted} from 'vue';
import {useMainStore} from "../../stores/mainstore.js";
import {storeToRefs} from 'pinia';
import {useI18n} from "vue-i18n";

const mainstore = useMainStore();
const {mousePosition, stopMousePosition} = mainstore;
const {mouse_coordinates} = storeToRefs(mainstore);
const {t} = useI18n();

onMounted(() => {
  mousePosition();
});

onBeforeUnmount(() => {
  stopMousePosition();
});
</script>

<template>
  <section>
    <div class="absolute bottom-4 left-4 z-20 p-3 bg-white/85 rounded shadow-lg text-sm">
      <div class="flex items-center gap-2">
        <i class="pi pi-map-marker text-blue-500"></i>
        <span v-if="mouse_coordinates.longitude !== null" class="font-mono">
          {{ t("mouseposition.lon") }} {{ mouse_coordinates.longitude.toFixed(6) }}° |
          {{ t("mouseposition.lat") }} {{ mouse_coordinates.latitude.toFixed(6) }}° |
          {{ t("mouseposition.height") }} {{ mouse_coordinates.height.toFixed(2) }}m
        </span>
        <span v-else class="text-gray-500">移动到地球表面后显示</span>
      </div>
    </div>
  </section>
</template>

<style scoped>
</style>
