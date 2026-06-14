<script setup >
import {ref} from 'vue';
import Button from "primevue/button";
import { useRouter } from "vue-router";

const menus = ref([
  {
    title:"Home",
  }, {
    title:"About",
  }, {
    title:"Contact",
  }, {
    title:"",
  }, {
    title:"",
  }, {
    title:"Contact Us",
  }, {
    title:"Contact Us",
  }, {
    title:"Contact Us",
  }
])

const router = useRouter();
function goto_comtwo(){
  // router.push("/comtwo");
  router.push({name:"comtwo"});
}
</script>

<template>
  <section class = "bg-[url('/assets/images/main_top.png')] border
                   bg-contain bg-center bg-no-repeat h-12">
    <div class="mt-5 grid grid-cols-8 grid-rows-1 w-3/4 mx-auto h-12 mt-14 gap-2">
      <Button v-for="item in menus" outlined
              class="text-amber-500 text-center border"
              severity="info" variant="text">
        {{item.title}}
      </Button>

      <Button variant="text">
        <router-link :to="{name: 'comtwo'}">ComTwo</router-link>/
      </Button>

      <Button variant="text" @click="goto_comtwo"></Button>
    </div>
  </section>
</template>

<style scoped>

</style>