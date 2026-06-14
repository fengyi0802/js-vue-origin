<script setup>
import { ref } from 'vue';
import Slider from 'primevue/slider';
import InputText from 'primevue/inputtext';
import {useMainStore} from "../../stores/mainstore.js";

const mainstore = useMainStore();
const {slider}=mainstore;

const value = ref(50);
</script>

<template>
<section>
  <div class="w-100">
    <Slider v-model="value"  min="0"  max="100"  @update:model-value="slider(value)" />
  </div>
</section>
</template>

<style scoped>

</style>