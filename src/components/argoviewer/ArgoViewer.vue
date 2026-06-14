<script setup>
import {computed, onMounted, ref, watch} from 'vue';
import {VueUiXy} from "vue-data-ui/vue-ui-xy";
import {storeToRefs} from "pinia";
import {useMainStore} from "../../stores/mainstore.js";

const mainstore = useMainStore();
const {argo_core_data} = storeToRefs(mainstore);

const config = ref({
  responsive: false,
  theme: " ",
  chart: {
    title: {
      text: 'Title',
      textAlign: 'left',
      paddingLeft: 24,
      subtitle: {
        text: 'Subtitle'
      }
    },
    padding: {
      top: 0,
      bottom: 0
    },
    legend: {
      position: 'top',
      show: false,
    },
    tooltip: {
      showPercentage: false,
      backgroundOpacity: 70,
      roundingValue: 3
    },
    grid: {
      frame: {
        show: true,
      },
      labels: {
        fontSize: 16,
        axis: {
          yLabel: ' ',
          fontSize: 20,
          xLabel: '',
          xLabelOffsetY: 0
        },
        xAxis: {
          showBaseline: true,
          useNiceScale: true
        },
        xAxisLabel: {
          show: false
        },
        yAxis: {
          reverse: true,
          useNiceScale: true
        }
      }
    },

    zoom: {
      minimap: {
        show: true,
      }
    }
  },

  line: {
    radius: 5,
    useGradient: true,
    labels: {
      show: false,
      offsetY: -12,
      rounding: 1
    }
  },
});

function numberValue(value){
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function numberArray(value){
  const toNumbers = (items) => items.map(numberValue).filter((item) => item !== null);

  if(Array.isArray(value)){
    return toNumbers(value);
  }
  if(typeof value === 'string' && value.startsWith('[') && value.endsWith(']')){
    try{
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? toNumbers(parsed) : toNumbers([parsed]);
    } catch (error) {
      return toNumbers(value.slice(1,-1).split(','));
    }
  }
  const number = numberValue(value);
  return number === null ? [] : [number];
}

const profilePoints = computed(() => {
  const data = Array.isArray(argo_core_data.value) ? argo_core_data.value : [];
  return data.flatMap((feature) => {
    const properties = feature?.properties ?? {};
    const pressures = numberArray(properties.pressure);
    const temperatures = numberArray(properties.temperature);
    const length = Math.min(pressures.length, temperatures.length);

    return Array.from({length}, (_, index) => ({
      pressure: pressures[index],
      temperature: temperatures[index],
    }));
  });
});

const series = computed(() => profilePoints.value.map((point) => point.pressure));

const dataset = computed(() => [{
  name: 'TEMP / PRES',
  type: 'line',
  series: series.value,
  smooth: true,
  dashed: false,
  shape: 'circle',
}]);

watch(argo_core_data, (data) => {
  const firstFeature = Array.isArray(data) ? data[0] : null;
  console.log("argo_core_data fields", Object.keys(firstFeature?.properties ?? {}));
  console.log("argo_core_data first feature", firstFeature);
}, {immediate: true});

onMounted(() => {
  console.log('Component of ArgoViewer mounted.');
})
</script>

<template>
  <section>
    <div class="card">
      <vue-ui-xy v-if="series.length" :config="config" :dataset="dataset">
        <template #tooltip={datapoint}>
          {{ datapoint[0].x }}
          {{ datapoint[0].value }}
        </template>
      </vue-ui-xy>
      <div v-else>No history plot data</div>
    </div>
  </section>
</template>

<style scoped>

</style>
