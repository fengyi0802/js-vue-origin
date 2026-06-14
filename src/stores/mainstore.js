import {defineStore} from 'pinia';
import {ref, shallowRef} from "vue";
import CesiumCamera from '../utils/cesiumcamera.js';

const store_id = 'mainstore';

const count = ref(0);
const debug = ref(true);
const viewer_store = shallowRef(null);
const mouse_handler = shallowRef(null);
const sensors=ref([]);
const mouse_coordinates = ref({
    longitude: null,
    latitude: null,
    height: null,
});

const argo_core_data=ref([]);

const platform_number = ref("1901730");

const select_date = ref("");
const select_boa_depth = ref("CMLD");
const select_boa_pres = ref(null);
const boa_depth_query = ref(null);

function increment() {
    count.value = count.value + 1;
}

function setViewer(viewer) {
    viewer_store.value = viewer;
    console.log('setViewer ', viewer);
}

function flyto(lng, lat, height = 50000) {
    const viewer = viewer_store.value;
    if (!viewer) return;
    console.log('flyto ', lng, lat);
    CesiumCamera.flyto(viewer, lng, lat, height);
}

function slider (a){
    const viewer = viewer_store.value;
    if (!viewer) return;
    viewer.scene.splitPosition=a/100;

}

function mousePosition() {
    const viewer = viewer_store.value;
    if (!viewer) return;

    if (mouse_handler.value) {
        mouse_handler.value.destroy();
        mouse_handler.value = null;
    }

    mouse_handler.value = CesiumCamera.mousePosition(viewer, (coords) => {
        mouse_coordinates.value = coords;
    });
}

function stopMousePosition() {
    if (mouse_handler.value) {
        mouse_handler.value.destroy();
        mouse_handler.value = null;
    }
}

const store = {
    count,
    debug,
    mouse_coordinates,
    viewer_store,
    platform_number,
    argo_core_data,
    sensors,
    select_date,
    select_boa_depth,
    select_boa_pres,
    boa_depth_query,
    increment,
    setViewer,
    flyto,
    mousePosition,
    stopMousePosition,
    slider,
};

function storeSetup() {
    return store;
}

const useMainStore = defineStore(store_id, storeSetup);
export {useMainStore};
