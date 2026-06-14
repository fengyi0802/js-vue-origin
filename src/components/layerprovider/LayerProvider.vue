<script setup>
import {onBeforeUnmount, watch} from "vue";
import {storeToRefs} from "pinia";

import {useMainStore} from "../../stores/mainstore.js";
import {loadWMS} from "../../utils/cesiumWMS.js";

const props = defineProps({
  viewer: {
    type: Object,
    required: false,
    default: null,
  },
});

const mainstore = useMainStore();
const {platform_number, boa_depth_query} = storeToRefs(mainstore);

const GEOSERVER_WORKSPACE = "argoproject";
const GEOSERVER_WMS_URL = "/geoserver/argoproject/wms";
const GEOSERVER_WFS_URL = "/geoserver/argoproject/wfs";

const managedLayers = new Map();
let layerRequestId = 0;

const LAYER_GROUPS = {
  staticWms: "static-wms",
  platformWms: "platform-wms",
  boaDepthWms: "boa-depth-wms",
  // Reserve more groups here later, such as vector, terrain, pointCloud, or model.
};

const BOA_LAYER_TYPES = new Set(["CMLD", "ILD", "MLD", "salt", "temp"]);
const BOA_PROFILE_LAYER_TYPES = new Set(["salt", "temp"]);

function getViewer() {
  return props.viewer ?? null;
}

function removeManagedLayer(layerKey) {
  const viewer = getViewer();
  const layer = managedLayers.get(layerKey);
  if (!viewer || !layer) return;

  viewer.imageryLayers.remove(layer, true);
  managedLayers.delete(layerKey);
}

function clearLayerGroup(groupName) {
  [...managedLayers.keys()]
    .filter((layerKey) => layerKey.startsWith(`${groupName}:`))
    .forEach(removeManagedLayer);
}

function addManagedWmsLayer({key, url, layerName, style = "", filter = "1=1", replace = true,index}) {
  const viewer = getViewer();
  if (!viewer) return null;

  if (managedLayers.has(key) && !replace) {
    return managedLayers.get(key);
  }

  if (replace) {
    removeManagedLayer(key);
  }

  const layer = loadWMS(viewer, url, layerName, style, filter);
  if (layer) {
    if (typeof index === 'number') {
      viewer.imageryLayers.add(layer, index);
    }

    else {
      viewer.imageryLayers.add(layer);
    }
    managedLayers.set(key, layer);
  return layer;
  }
}

function buildPlatformWmsLayers(platformNumber) {
  const featureId = `ar_index_global_traj.${platformNumber}`;
  const trajectoryFilter = `IN ('${featureId}')`;
  const profileFilter = "SELECT pres=200";

  return [
    {
      key: `${LAYER_GROUPS.platformWms}:trajectory`,
      url: GEOSERVER_WMS_URL,
      layerName: "ar_index_global_traj",
      style: "traj1",
      filter: trajectoryFilter,
      index:3,
    },
    // {
    //   key: `${LAYER_GROUPS.platformWms}:temperature`,
    //   url: GEOSERVER_WMS_URL,
    //   layerName: "boa_argo_202412_temp",
    //   style: "temp1",
    //   filter: profileFilter,
    // },
    // Reserved salinity layer. Uncomment it when the layer should be shown.
    // {
    //   key: `${LAYER_GROUPS.platformWms}:salinity`,
    //   url: GEOSERVER_WMS_URL,
    //   layerName: "boa_argo_202412_salt",
    //   style: "",
    //   filter: profileFilter,
    // },
  ];
}

async function loadPlatformMetadata(platformNumber, requestId) {
  const featureId = `ar_index_global_traj.${platformNumber}`;
  const params = new URLSearchParams({
    service: "WFS",
    version: "2.0.0",
    request: "GetFeature",
    outputFormat: "application/json",
    typeNames: `${GEOSERVER_WORKSPACE}:ar_index_global_traj`,
    featureID: featureId,
  });

  try {
    const response = await fetch(`${GEOSERVER_WFS_URL}?${params}`);
    const content = await response.json();
    if (requestId !== layerRequestId) return null;

    const properties = content.features?.[0]?.properties;
    if (!properties) {
      console.warn(`No trajectory metadata found for platform ${platformNumber}`);
      return null;
    }

    const {longitude_min, latitude_min, longitude_max, latitude_max} = properties;
    if ([longitude_min, latitude_min, longitude_max, latitude_max].some((value) => value == null)) {
      return null;
    }

    return {
      longitude_min,
      latitude_min,
      longitude_max,
      latitude_max,
    };
  } catch (error) {
    console.error("Failed to load platform metadata", error);
    return null;
  }
}

async function reloadPlatformWmsLayers() {
  const viewer = getViewer();
  if (!viewer) {
    console.warn("Cesium Viewer is not ready. WMS layers were not loaded.");
    return;
  }

  const requestId = ++layerRequestId;
  clearLayerGroup(LAYER_GROUPS.platformWms);

  const platformNumber = String(platform_number.value ?? "").trim();
  if (!platformNumber) return;

  buildPlatformWmsLayers(platformNumber).forEach(addManagedWmsLayer);
  await loadPlatformMetadata(platformNumber, requestId);
}

function reloadStaticWmsLayers() {
  const viewer = getViewer();
  if (!viewer) return;

  clearLayerGroup(LAYER_GROUPS.staticWms);
  addManagedWmsLayer({
    key: `${LAYER_GROUPS.staticWms}:argometa`,
    url: GEOSERVER_WMS_URL,
    layerName: `${GEOSERVER_WORKSPACE}:argometa`,
    style: "",
    filter: "1=1",
    index:2,
  });
}

function reloadBoaDepthWmsLayer() {
  const viewer = getViewer();
  if (!viewer) return;

  const query = boa_depth_query.value;
  const date = String(query?.date ?? "").trim();
  const layerType = String(query?.layerType ?? "").trim();
  const isProfileLayer = BOA_PROFILE_LAYER_TYPES.has(layerType);
  const normalizedLayerType = isProfileLayer ? layerType : layerType.toUpperCase();

  if (date !== "202306" || !BOA_LAYER_TYPES.has(normalizedLayerType)) {
    clearLayerGroup(LAYER_GROUPS.boaDepthWms);
    return;
  }

  if (isProfileLayer && (query.pres === null || query.pres === "" || query.pres === undefined)) {
    clearLayerGroup(LAYER_GROUPS.boaDepthWms);
    return;
  }

  clearLayerGroup(LAYER_GROUPS.boaDepthWms);
  addManagedWmsLayer({
    key: `${LAYER_GROUPS.boaDepthWms}:${date}:${normalizedLayerType}:${query.id}`,
    url: GEOSERVER_WMS_URL,
    layerName: `${GEOSERVER_WORKSPACE}:boa_argo_${date}_${normalizedLayerType}`,
    style: "",
    filter: isProfileLayer ? `SELECT pres=${query.pres}` : "1=1",
    index:1,
  });
}

function reloadVectorLayers() {
  // Reserved for GeoJSON, CZML, Entity, and other vector layers.
}

function reloadTerrainLayers() {
  // Reserved for Cesium TerrainProvider and other terrain sources.
}

function reloadOtherLayers() {
  reloadVectorLayers();
  reloadTerrainLayers();
}

async function reloadLayers() {
  reloadStaticWmsLayers();
  reloadBoaDepthWmsLayer();
  await reloadPlatformWmsLayers();
  reloadOtherLayers();
}

function clearLayers() {
  [...managedLayers.keys()].forEach(removeManagedLayer);
}

watch(
  () => props.viewer,
  (newViewer) => {
    if (newViewer) {
      reloadLayers();
    }
  },
  {immediate: true},
);

watch(platform_number, (newVal, oldVal) => {
  console.log(`Platform number changed from ${oldVal} to ${newVal}. Reloading WMS layers.`);
  reloadPlatformWmsLayers();
});

watch(boa_depth_query, () => {
  reloadBoaDepthWmsLayer();
});

onBeforeUnmount(() => {
  layerRequestId += 1;
  clearLayers();
});

defineExpose({
  reloadLayers,
  clearLayers,
});

</script>

<template></template>

<style scoped></style>
