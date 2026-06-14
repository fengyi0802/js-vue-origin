<script setup>
import {useI18n} from "vue-i18n";
import axios from 'axios';
import {onMounted, ref} from 'vue';
import {Button, InputText} from "primevue";
import {storeToRefs} from 'pinia';
import {useMainStore} from "../../stores/mainstore.js";

/*----properties----*/
const props = defineProps({})


/*----reference-----*/
const address=ref('江苏海洋大学')
const {t} = useI18n();
const mainstore = useMainStore();
const {count,debug}= storeToRefs(mainstore);
const {increment,flyto}=mainstore;


/*----methods-------*/
function response(content){
  console.log(content.data.location.lat);
  console.log(content.data.location.lon);
  const lat=Number(content.data.location.lat);
  const lng=Number(content.data.location.lon);
  console.log("response",lng,lat);
  flyto(lng,lat);
}

function error(content){
  console.log(content);
}

function finish(content){
  console.log(content);
}

function geocoding(){
  const config = {
    method:'get',
    baseURL:"https://api.tianditu.gov.cn",
    url:"/geocoder",
    params:{
      "ds":`{"keyWord":"${address.value}"}`,
      "tk":"05a91c4f134295d14f3e5803fd79ee51",
    }
  };

  //console.log(config);
  console.log("geocoding");
  axios.request(config).then(response).catch(error).finally(finish);
}

/*----lifespan------*/
onMounted(()=>{
  console.log("onMounted");
})

</script>

<template>
  <section class="text-blue-500">
    <h5 class="text-xl">{{t("homepage.title")}}</h5>
    <InputText v-model="address"></InputText>
    <Button :label="t('geocoder.search')" icon="pi pi-search" @click="geocoding" class="bg-blue-500! hover:bg-blue-700! text-white"></Button>

  </section>
</template>

<style scoped>

</style>
