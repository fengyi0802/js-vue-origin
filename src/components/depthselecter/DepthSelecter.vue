<script setup>
import {computed, ref, watch} from "vue";
import {storeToRefs} from "pinia";
import Button from "primevue/button";
import DatePicker from "primevue/datepicker";
import InputNumber from "primevue/inputnumber";
import Select from "primevue/select";

import {useMainStore} from "../../stores/mainstore.js";

const mainstore = useMainStore();
const {select_date, select_boa_depth, select_boa_pres, boa_depth_query} = storeToRefs(mainstore);

const date = ref(new Date(2023, 5, 1));
const depthOptions = [
  {label: "CMLD", value: "CMLD"},
  {label: "ILD", value: "ILD"},
  {label: "MLD", value: "MLD"},
  {label: "Salt", value: "salt"},
  {label: "Temp", value: "temp"},
];

const profileLayerTypes = new Set(["salt", "temp"]);

const month = computed(() => {
  if (!date.value) return "";
  return date.value.getMonth() + 1;
});

const year = computed(() => {
  if (!date.value) return "";
  return date.value.getFullYear();
});

const date_val = computed(() => {
  if (!date.value) return "";
  const m = String(month.value).padStart(2, "0");
  return `${year.value}${m}`;
});

const needsPres = computed(() => profileLayerTypes.has(select_boa_depth.value));
const canLoadLayer = computed(() => {
  if (select_date.value !== "202306") return false;
  if (needsPres.value) return select_boa_pres.value !== null && select_boa_pres.value !== "";
  return Boolean(select_boa_depth.value);
});

function loadSelectedBoaLayer() {
  if (!canLoadLayer.value) return;

  boa_depth_query.value = {
    id: Date.now(),
    date: select_date.value,
    layerType: select_boa_depth.value,
    pres: needsPres.value ? select_boa_pres.value : null,
  };
}

watch(date_val, (newVal) => {
  select_date.value = newVal === "202306" ? newVal : "";
}, {immediate: true});

watch(select_boa_depth, () => {
  if (!needsPres.value) {
    select_boa_pres.value = null;
  }
});
</script>

<template>
  <section class="depth-selecter">
    <DatePicker v-model="date" view="month" dateFormat="mm/yy" />
    <Select
      v-model="select_boa_depth"
      :options="depthOptions"
      optionLabel="label"
      optionValue="value"
      class="depth-select"
    />
    <InputNumber
      v-if="needsPres"
      v-model="select_boa_pres"
      class="pres-input"
      inputClass="pres-input-field"
      :minFractionDigits="0"
      :maxFractionDigits="6"
      placeholder="pres"
    />
    <Button
      label="加载"
      icon="pi pi-check"
      :disabled="!canLoadLayer"
      @click="loadSelectedBoaLayer"
    />
    <div class="depth-status" :class="{disabled: select_date !== '202306'}">
      {{
        select_date === "202306"
          ? `${date_val} ${select_boa_depth}${needsPres && select_boa_pres !== null ? ` pres=${select_boa_pres}` : ""}`
          : "当前仅支持 202306"
      }}
    </div>
  </section>
</template>

<style scoped>
.depth-selecter {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: rgba(255, 255, 255, 0.92);
  border-radius: 8px;
}

.depth-select {
  min-width: 120px;
}

.pres-input {
  width: 120px;
}

:deep(.pres-input-field) {
  width: 120px;
}

.depth-status {
  min-width: 180px;
  color: #0f172a;
  font-size: 14px;
  font-weight: 600;
}

.depth-status.disabled {
  color: #b91c1c;
}
</style>
