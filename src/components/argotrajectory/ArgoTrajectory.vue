<script setup>
import {ref} from "vue";
import axios from "axios";
import InputText from "primevue/inputtext";
import Button from "primevue/button";
import TreeTable from 'primevue/treetable';
import Column from 'primevue/column';
import Divider from 'primevue/divider';
import InputGroup from 'primevue/inputgroup';
import {useI18n} from "vue-i18n";
import {useMainStore} from "../../stores/mainstore.js";
import {Galleria} from "primevue";
import {storeToRefs} from "pinia";

const {t} = useI18n();
const mainstore = useMainStore();
const {platform_number,argo_core_data,sensors} = storeToRefs(mainstore);
const nodes = ref([]);
const numberReturned = ref("");
const selectedKey = ref("");
const sensorresult = ref([]);


function update_page(value){
  console.log(value);
}
function selectedItem(event){
  console.log(event.target.innerHTML);//innerText

}
function selectedCycle(node){
  const cycle_number = Number(node.data.cycle_number);
  console.log(node.data.cycle_number);
  const data = sensorresult.value.filter(
      (feature) => Number(feature.properties.cycle_number) === cycle_number
  );
  if(data.length===0){
    argo_core_data.value = [];
    alert("No sensor data");
    return;
  }
  console.log("selected sensor data", data);
  argo_core_data.value = data;
}

//axios
function response_cycles(content) {
  if (content.status === 200) {
    console.log(content);
    numberReturned.value=content.data.numberReturned;
    const data = content.data.features;//
    nodes.value = data.map(
        (feature) => ({
          key: feature.properties.cycle_number,
          data: feature.properties
        })
    );
  }
}

function response_sensors(content){
  if (content.status === 200) {
    console.log(content);
    numberReturned.value=content.data.numberReturned;
    if(content.data.numberReturned===0){
      alert("No data");
      return;
    }
    const excludeKeys = ['cycle_number'];
    const data = content.data.features;
    const sensors_arr = Object.keys(data[0].properties).filter(key => !excludeKeys.includes(key));// ['TEMP','PSAL','PH','DXOY']
    const NAME_MAP = {
      temperature: 'TEMP',
      salinity: 'PSAL',
      pressure: 'PRES',
    };
    sensors.value = sensors_arr.map(
        (feature, index) => ({
          id: index,
          name: NAME_MAP[feature]
        })
    );
  }
}

function response_argocore(content) {
  if (content.status === 200) {
    sensorresult.value = content.data.features;
    argo_core_data.value = [];
  }
}

function error(content) {
  console.log(content);
}

function finish(content) {
  console.log(content);
}

async function query_cycles_sensors() {
  /*
   http://localhost:8080/geoserver/argoproject/wfs?
   service=WFS&
   version=2.0.0&
   request=GetFeature&
   outputFormat=application/json&
   typeNames=argoproject:argo_cycles_meta&
   cql_filter=platform_number='5905184'&
   propertyName=cycle_number,longitude,latitude,cycle_date
  */
  const config_cycles = {
    method: "get", // "post" "delete" "update"
    baseURL: "/geoserver/",
    url: "/argoproject/wfs",
    params: {
      "service": "WFS",
      "version": "2.0.0",
      "request": "GetFeature",
      "outputFormat": "application/json",
      "typeNames": "argoproject:vargo_cycles_meta",
      "cql_filter": `platform_number=${platform_number.value}`,
      "propertyName": "cycle_number,longitude,latitude",
      "sortBy":"cycle_date"
    }
  };
  const config_sensors = {
    method: "get", // "post" "delete" "update"
    baseURL: "/geoserver/",
    url: "/argoproject/wfs",
    params: {
      "service": "WFS",
      "version": "2.0.0",
      "request": "GetFeature",
      "outputFormat": "application/json",
      "typeNames": "argoproject:vargo_core",
      "cql_filter": `platform_number=${platform_number.value}`,
      "propertyName": "cycle_number,pressure,temperature,salinity",
    }
  };

  // axios.request(config_cycles).then(response_cycles).catch(error).finally(finish);
  // axios.request(config_sensors).then(response_sensors).catch(error).finally(finish);
  try{
    const[cycles_,sensors_]=await Promise.all([
      axios.request(config_cycles),
      axios.request(config_sensors),
    ]);
    //
    response_cycles(cycles_);
    response_sensors(sensors_);
    response_argocore(sensors_);
  } catch (error) {
    console.log(error);
  }

}
</script>

<template>
  <section>
    <InputGroup>
      <InputText v-model="platform_number"></InputText>
      <Button :label="t('geocoder.search')" severity="info" @click="query_cycles_sensors"></Button>
    </InputGroup>
    <!--dt design token-->
    <Divider align="center">{{numberReturned}}</Divider>
    <div class="text-blue-100">
      <Galleria :numVisible="3" :value="sensors" style="height: 90px" @update:page="update_page">
        <template #thumbnail="slotProps">
          <Button  :label="slotProps.item.name" class="mt-1" outlined rounded severity="info" @click="selectedItem"></Button>
        </template>
      </Galleria>
    </div>
    <Divider align="center">{{Object.keys(selectedKey)[0]}}</Divider>

    <!--    <div style="width: 450px" class="text-amber-50">-->
    <!--      <ScrollPanel style="width:85%; height: 60px" class="text-blue-200">-->
    <!--      {{sensorresult}}-->
    <!--    </ScrollPanel>-->
    <!--    </div>-->

    <div>
      <TreeTable v-model:selectionKeys="selectedKey" :value="nodes" :paginator="true" :rows="7" selection-mode="single"
                 @node-select="selectedCycle">
        <Column field="cycle_number" :header="t('argotrajectory.name')"></Column>
        <Column field="longitude" :header="t('argotrajectory.lon')"></Column>
        <Column field="latitude" :header="t('argotrajectory.lat')"></Column>
        <!--        <Column field="cycle_date" :header="t('Cesium.date')"></Column>-->
      </TreeTable>
    </div>



  </section>
</template>
