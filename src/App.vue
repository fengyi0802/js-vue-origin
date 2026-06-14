<script setup>
import {ref} from "vue";
import {VueUiCursor} from "vue-data-ui/vue-ui-cursor";
import Toast from "primevue/toast";
import CesiumIon from "./components/cesiumion/CesiumIon.vue";
import MainPage from "./components/mainpage/MainPage.vue";
import GeoCoder from "./components/geocoder/GeoCoder.vue";
import MousePosition from "./components/mouseposition/MousePosition.vue";
import ChangeLangs from "./components/langs/ChangeLangs.vue";
import CesiumSlider from "./components/cesiumslider/CesiumSlider.vue";
import ArgoTrajectory from "./components/argotrajectory/ArgoTrajectory.vue";
import ArgoViewer from "./components/argoviewer/ArgoViewer.vue";
import MainHeader from "./components/mainheader/MainHeader.vue";
import DepthSelecter from "./components/depthselecter/DepthSelecter.vue";
import DepthLegends from "./components/depthlegends/DepthLegends.vue";
import MetaPanel from "./components/metapanel/MetaPanel.vue";

const config = ref({
  showCoordinates: false,
  centerCircleRadius: 36,
  isLoading: true,
  useWaveOnClick: true,
});

// const images=ref([
//     {
//       id:123,
//       name:"TEMP"
//     },
//     {
//       id:456,
//       name:"PSAL"
//     },
//   {
//     id:789,
//     name:"DOXY"
//   }
//   ]);
/*-----------------------------------------------------------------------*/

</script>

<template>
  <section class="h-dvh">

    <cesium-ion class="h-full" :register-to-store="true"></cesium-ion>

<!--    &lt;!&ndash;  Vue Data UI 光标组件&ndash;&gt;-->

    <vue-ui-cursor :config="config"></vue-ui-cursor>
<!--    <main-header class="fixed top-2 w-full z-20"></main-header>-->
<!--    <router-view></router-view>-->

<!--    <argo-trajectory class="fixed top-12 right-10"></argo-trajectory>-->
<!--    <argo-viewer class="fixed top-48 left-10 w-1/3 h-2/3 border border-amber-300 rounded-2xl overflow-hidden p-4"></argo-viewer>-->
<!--    <geo-coder class="fixed top-10 left-10"></geo-coder>-->
    <depth-selecter class="fixed top-4 left-4 z-20"></depth-selecter>
    <depth-legends class="fixed bottom-4 left-4 z-20"></depth-legends>
    <meta-panel/>
<!--    <change-langs class="fixed top-0 right-10"></change-langs>-->
<!--    <cesium-slider class=" fixed bottom-10 right-1/2 translate-x-1/2 "></cesium-slider>-->
<!--    <mouse-position class="fixed bottom-0 right-36 bg-transparent"></mouse-position>-->
<!--    <main-page class="">-->
<!--      <cesium-ion class="h-full" :register-to-store="false"></cesium-ion>-->
<!--    </main-page>-->
<!--    <Toast position="bottom-right"/>-->
  </section>
</template>
