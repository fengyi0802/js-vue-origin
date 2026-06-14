<script setup>
import {computed, onBeforeUnmount, ref, watch} from "vue";
import {storeToRefs} from "pinia";
import * as Cesium from "cesium";

import {useMainStore} from "../../stores/mainstore.js";

const mainstore = useMainStore();
const {viewer_store, boa_depth_query} = storeToRefs(mainstore);

const GEOSERVER_WORKSPACE = "argoproject";
const GEOSERVER_WMS_URL = "/geoserver/argoproject/wms";
const BOA_LAYER_TYPES = new Set(["CMLD", "ILD", "MLD", "salt", "temp"]);
const BOA_PROFILE_LAYER_TYPES = new Set(["salt", "temp"]);

const hoverInfo = ref({
  longitude: null,
  latitude: null,
  value: "",
  loading: false,
});

let handler = null;
let hoverTimer = null;
let pickRequestId = 0;

const activeQuery = computed(() => boa_depth_query.value);
const activeLayerType = computed(() => {
  const layerType = String(activeQuery.value?.layerType ?? "").trim();
  return BOA_PROFILE_LAYER_TYPES.has(layerType) ? layerType : layerType.toUpperCase();
});
const activeLabel = computed(() => {
  if (!activeLayerType.value) return "";
  if (BOA_PROFILE_LAYER_TYPES.has(activeLayerType.value)) {
    return `${activeLayerType.value} pres=${activeQuery.value?.pres}`;
  }
  return activeLayerType.value;
});
const isBoaLayerActive = computed(() => {
  return activeQuery.value?.date === "202306" && BOA_LAYER_TYPES.has(activeLayerType.value);
});
const activeLayerName = computed(() => {
  if (!isBoaLayerActive.value) return "";
  return `${GEOSERVER_WORKSPACE}:boa_argo_${activeQuery.value.date}_${activeLayerType.value}`;
});
const legendUrl = computed(() => {
  if (!activeLayerName.value) return "";

  const params = new URLSearchParams({
    service: "WMS",
    version: "1.3.0",
    request: "GetLegendGraphic",
    format: "image/png",
    layer: activeLayerName.value,
    transparent: "true",
  });

  return `${GEOSERVER_WMS_URL}?${params}`;
});

function clearHoverInfo() {
  hoverInfo.value = {
    longitude: null,
    latitude: null,
    value: "",
    loading: false,
  };
}

function stopPicking() {
  pickRequestId += 1;

  if (hoverTimer) {
    clearTimeout(hoverTimer);
    hoverTimer = null;
  }

  if (handler && !handler.isDestroyed()) {
    handler.destroy();
  }

  handler = null;
}

function formatCoordinate(value) {
  if (value == null || Number.isNaN(Number(value))) return "-";
  return Number(value).toFixed(4);
}

function formatFeatureValue(feature) {
  if (!feature) return "";

  const properties = feature.properties ?? {};
  const names = typeof properties.getNames === "function"
    ? properties.getNames()
    : Object.keys(properties);

  const preferredNames = ["GRAY_INDEX", "Band1", "value", "VALUE", "depth", activeLayerType.value];
  const propertyName = preferredNames.find((name) => names.includes(name)) ?? names[0];
  if (!propertyName) return feature.name ?? "";

  const rawValue = typeof properties.getValue === "function"
    ? properties.getValue(propertyName)
    : properties[propertyName];

  if (rawValue == null || rawValue === "") return feature.name ?? "";
  const numericValue = Number(rawValue);

  return Number.isFinite(numericValue) ? numericValue.toFixed(3) : String(rawValue);
}

async function pickBoaValue(viewer, windowPosition, requestId) {
  const ray = viewer.camera.getPickRay(windowPosition);
  if (!ray) return;

  const cartesian = viewer.scene.globe.pick(ray, viewer.scene);
  if (!cartesian) return;

  const cartographic = Cesium.Cartographic.fromCartesian(cartesian);
  const longitude = Cesium.Math.toDegrees(cartographic.longitude);
  const latitude = Cesium.Math.toDegrees(cartographic.latitude);

  hoverInfo.value = {
    longitude,
    latitude,
    value: "",
    loading: true,
  };

  try {
    const features = await viewer.imageryLayers.pickImageryLayerFeatures(ray, viewer.scene);
    if (requestId !== pickRequestId) return;

    const value = Array.isArray(features) && features.length > 0
      ? formatFeatureValue(features[0])
      : "";

    hoverInfo.value = {
      longitude,
      latitude,
      value,
      loading: false,
    };
  } catch (error) {
    if (requestId !== pickRequestId) return;
    hoverInfo.value = {
      longitude,
      latitude,
      value: "",
      loading: false,
    };
    console.warn("Failed to pick BOA WMS value", error);
  }
}

function startPicking() {
  stopPicking();
  clearHoverInfo();

  const viewer = viewer_store.value;
  if (!viewer || !isBoaLayerActive.value) return;

  handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
  handler.setInputAction((movement) => {
    if (hoverTimer) {
      clearTimeout(hoverTimer);
    }

    const windowPosition = Cesium.Cartesian2.clone(movement.endPosition);
    const requestId = ++pickRequestId;

    hoverTimer = setTimeout(() => {
      pickBoaValue(viewer, windowPosition, requestId);
    }, 180);
  }, Cesium.ScreenSpaceEventType.MOUSE_MOVE);
}

watch([viewer_store, boa_depth_query], startPicking, {immediate: true});

onBeforeUnmount(stopPicking);
</script>

<template>
  <aside v-if="isBoaLayerActive" class="depth-legends">
    <header class="legend-header">
      <span>{{ activeLabel }}</span>
      <small>{{ activeLayerName }}</small>
    </header>

    <img v-if="legendUrl" class="legend-image" :src="legendUrl" :alt="`${activeLabel} legend`" />

    <dl class="hover-panel">
      <div>
        <dt>经度</dt>
        <dd>{{ formatCoordinate(hoverInfo.longitude) }}</dd>
      </div>
      <div>
        <dt>纬度</dt>
        <dd>{{ formatCoordinate(hoverInfo.latitude) }}</dd>
      </div>
      <div>
        <dt>值</dt>
        <dd>{{ hoverInfo.loading ? "读取中..." : (hoverInfo.value || "-") }}</dd>
      </div>
    </dl>
  </aside>
</template>

<style scoped>
.depth-legends {
  width: 260px;
  padding: 12px;
  color: #0f172a;
  background: rgba(255, 255, 255, 0.94);
  border: 1px solid rgba(15, 23, 42, 0.12);
  border-radius: 8px;
  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.16);
}

.legend-header {
  display: grid;
  gap: 2px;
  margin-bottom: 10px;
}

.legend-header span {
  font-size: 15px;
  font-weight: 700;
}

.legend-header small {
  overflow: hidden;
  color: #475569;
  font-size: 11px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.legend-image {
  display: block;
  max-width: 100%;
  margin-bottom: 12px;
}

.hover-panel {
  display: grid;
  gap: 6px;
  margin: 0;
}

.hover-panel div {
  display: grid;
  grid-template-columns: 52px 1fr;
  align-items: center;
  gap: 8px;
}

.hover-panel dt {
  color: #64748b;
  font-size: 12px;
}

.hover-panel dd {
  margin: 0;
  color: #0f172a;
  font-size: 13px;
  font-weight: 600;
}
</style>
