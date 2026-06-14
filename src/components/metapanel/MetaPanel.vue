<script setup>
import {computed, onMounted, ref} from "vue";
import axios from "axios";
import {VueUiDonut} from "vue-data-ui/vue-ui-donut";
import {VueUiKpi} from "vue-data-ui/vue-ui-kpi";
import {VueUiVerticalBar} from "vue-data-ui/vue-ui-vertical-bar";

const GEOSERVER_WFS_URL = "/geoserver/argoproject/wfs";
const ARGOMETA_TYPENAME = "argoproject:argometa";
const CORE_FLOAT_COUNT = 4082;

const loading = ref(false);
const errorMessage = ref("");
const features = ref([]);
const fieldNames = ref([]);
const lastUpdated = ref("");

const palette = ["#2563eb", "#16a34a", "#f97316", "#9333ea", "#0891b2", "#dc2626", "#475569", "#ca8a04"];

const kpiBaseConfig = {
  backgroundColor: "transparent",
  fontFamily: "inherit",
  titleColor: "#64748b",
  titleFontSize: 12,
  valueColor: "#0f172a",
  valueFontSize: 28,
  valueBold: true,
  valueRounding: 0,
  useAnimation: true,
};

const donutConfig = {
  responsive: true,
  style: {
    chart: {
      backgroundColor: "transparent",
      color: "#0f172a",
      layout: {
        labels: {
          dataLabels: {
            show: true,
          },
        },
        donut: {
          strokeWidth: 48,
        },
      },
      legend: {
        show: true,
        position: "bottom",
      },
      title: {
        text: "浮标类型",
        color: "#0f172a",
        textAlign: "left",
        fontSize: 16,
        bold: true,
      },
    },
  },
  userOptions: {
    show: false,
  },
  table: {
    show: false,
  },
};

const centerBarConfig = {
  responsive: true,
  style: {
    chart: {
      backgroundColor: "transparent",
      color: "#0f172a",
      title: {
        text: "数据中心浮标数量",
        color: "#0f172a",
        textAlign: "left",
        fontSize: 16,
        bold: true,
      },
      layout: {
        bars: {
          borderRadius: 4,
          dataLabels: {
            show: true,
          },
        },
        grid: {
          show: true,
          stroke: "#e2e8f0",
        },
      },
    },
  },
  userOptions: {
    show: false,
  },
  table: {
    show: false,
  },
};

function normalizeKey(key) {
  return String(key ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

function getProperty(properties, candidates) {
  const keys = Object.keys(properties ?? {});
  const exactKey = candidates.find((candidate) => Object.prototype.hasOwnProperty.call(properties, candidate));
  if (exactKey) return properties[exactKey];

  const normalizedCandidates = candidates.map(normalizeKey);
  const matchedKey = keys.find((key) => normalizedCandidates.includes(normalizeKey(key)));
  return matchedKey ? properties[matchedKey] : undefined;
}

function countBy(items, getter) {
  return items.reduce((result, item) => {
    const key = getter(item) || "未知";
    result.set(key, (result.get(key) ?? 0) + 1);
    return result;
  }, new Map());
}

function topEntries(map, limit = 8) {
  return [...map.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([name, value], index) => ({
      name,
      value,
      color: palette[index % palette.length],
    }));
}

const metadataRows = computed(() => {
  return features.value.map((feature) => feature?.properties ?? {});
});

function countUniqueFloats(rows) {
  const ids = new Set();

  rows.forEach((properties, index) => {
    const id = getProperty(properties, ["platform_number", "platform", "wmo", "float_id", "id"]);
    ids.add(id ?? index);
  });

  return ids.size;
}

function getLaunchYear(properties) {
  const launchDate = String(getProperty(properties, ["launch_date"]) ?? "").trim();
  const match = launchDate.match(/^(\d{4})/);
  return match ? Number(match[1]) : null;
}

const totalFloatCount = computed(() => {
  return countUniqueFloats(metadataRows.value);
});

const profileCount = computed(() => 58);

const activeFloatCount = computed(() => {
  const activeRows = metadataRows.value.filter((properties) => {
    const launchYear = getLaunchYear(properties);
    return launchYear !== null && launchYear >= 2021;
  });

  return countUniqueFloats(activeRows);
});

const centerCounts = computed(() => {
  return countBy(metadataRows.value, (properties) => {
    const center = getProperty(properties, ["data_center", "data_centre", "dac", "center", "centre", "institution"]);
    return String(center ?? "").trim();
  });
});

const centerCount = computed(() => centerCounts.value.size);
const centerDataset = computed(() => topEntries(centerCounts.value));

const coreFloatCount = computed(() => {
  return CORE_FLOAT_COUNT;
});

const bgcFloatCount = computed(() => {
  return Math.max(totalFloatCount.value - coreFloatCount.value, 0);
});

const typeDataset = computed(() => [
  {name: "Core", values: [coreFloatCount.value], color: "#2563eb"},
  {name: "BGC", values: [bgcFloatCount.value], color: "#16a34a"},
].filter((item) => item.values[0] > 0));

const summaryCards = computed(() => [
  {title: "浮标总数量", value: totalFloatCount.value},
  {title: "剖面总数量", value: profileCount.value},
  {title: "当前活动浮标", value: activeFloatCount.value},
  {title: "数据中心数量", value: centerCount.value},
]);

const centerTableRows = computed(() => centerDataset.value.map((item) => ({
  name: item.name,
  value: item.value,
  percent: totalFloatCount.value ? ((item.value / totalFloatCount.value) * 100).toFixed(1) : "0.0",
})));

function kpiConfig(title) {
  return {
    ...kpiBaseConfig,
    title,
  };
}

async function loadMetadata() {
  loading.value = true;
  errorMessage.value = "";

  try {
    const requestConfig = (typeNames) => ({
      method: "get",
      url: GEOSERVER_WFS_URL,
      params: {
        service: "WFS",
        version: "2.0.0",
        request: "GetFeature",
        outputFormat: "application/json",
        typeNames,
        count: 100000,
      },
    });

    const metadataResponse = await axios.request(requestConfig(ARGOMETA_TYPENAME));

    features.value = Array.isArray(metadataResponse.data?.features) ? metadataResponse.data.features : [];
    fieldNames.value = Object.keys(features.value[0]?.properties ?? {});
    lastUpdated.value = new Date().toLocaleString();
  } catch (error) {
    console.error("Failed to load Argo metadata", error);
    errorMessage.value = "Argo 元数据加载失败，请检查 GeoServer WFS 服务。";
  } finally {
    loading.value = false;
  }
}

onMounted(loadMetadata);
</script>

<template>
  <section class="meta-panel">
    <header class="panel-header">
      <div>
        <h2>Argo 元数据</h2>
        <p>{{ lastUpdated ? `更新时间：${lastUpdated}` : "从 GeoServer 读取 argoproject:argometa" }}</p>
      </div>
    </header>

    <div v-if="errorMessage" class="state-message error">{{ errorMessage }}</div>
    <div v-else-if="loading && !features.length" class="state-message">正在加载元数据...</div>

    <div class="kpi-grid">
      <article v-for="card in summaryCards" :key="card.title" class="metric-card">
        <VueUiKpi :dataset="card.value" :config="kpiConfig(card.title)" />
      </article>
    </div>

    <section class="chart-grid">
      <article class="chart-card">
        <VueUiDonut
          v-if="typeDataset.length"
          :dataset="typeDataset"
          :config="donutConfig"
        />
        <div v-else class="empty-chart">暂无 Core / BGC 统计数据</div>
      </article>

      <article class="chart-card wide">
        <VueUiVerticalBar
          v-if="centerDataset.length"
          :dataset="centerDataset"
          :config="centerBarConfig"
        />
        <div v-else class="empty-chart">暂无数据中心字段</div>
      </article>
    </section>

    <section class="table-section">
      <header>
        <h3>数据中心明细</h3>
        <span>{{ centerTableRows.length }} 个中心</span>
      </header>
      <table>
        <thead>
          <tr>
            <th>数据中心</th>
            <th>浮标数量</th>
            <th>占比</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in centerTableRows" :key="row.name">
            <td>{{ row.name }}</td>
            <td>{{ row.value }}</td>
            <td>{{ row.percent }}%</td>
          </tr>
        </tbody>
      </table>
    </section>

    <footer class="field-footer">
      已识别字段：{{ fieldNames.length ? fieldNames.join(", ") : "暂无" }}
    </footer>
  </section>
</template>

<style scoped>
.meta-panel {
  display: grid;
  gap: 14px;
  width: min(1120px, calc(100vw - 32px));
  max-height: calc(100vh - 32px);
  overflow: auto;
  padding: 16px;
  color: #0f172a;
  background: rgba(248, 250, 252, 0.96);
  border: 1px solid rgba(15, 23, 42, 0.12);
  border-radius: 8px;
  box-shadow: 0 16px 40px rgba(15, 23, 42, 0.18);
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.panel-header h2,
.table-section h3 {
  margin: 0;
  color: #0f172a;
  font-size: 18px;
  line-height: 1.2;
}

.panel-header p {
  margin: 4px 0 0;
  color: #64748b;
  font-size: 12px;
}

.state-message {
  padding: 10px 12px;
  color: #334155;
  background: #e0f2fe;
  border-radius: 6px;
  font-size: 13px;
}

.state-message.error {
  color: #991b1b;
  background: #fee2e2;
}

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(150px, 1fr));
  gap: 12px;
}

.metric-card,
.chart-card,
.table-section {
  min-width: 0;
  padding: 12px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
}

.chart-grid {
  display: grid;
  grid-template-columns: minmax(280px, 0.8fr) minmax(420px, 1.2fr);
  gap: 12px;
}

.chart-card {
  min-height: 330px;
}

.chart-card.wide {
  min-height: 330px;
}

.empty-chart {
  display: grid;
  min-height: 260px;
  place-items: center;
  color: #64748b;
  font-size: 13px;
}

.table-section {
  display: grid;
  gap: 10px;
}

.table-section header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #64748b;
  font-size: 12px;
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

th,
td {
  padding: 9px 10px;
  border-bottom: 1px solid #e2e8f0;
  text-align: left;
}

th {
  color: #475569;
  background: #f8fafc;
  font-weight: 700;
}

td:nth-child(2),
td:nth-child(3) {
  font-variant-numeric: tabular-nums;
}

.field-footer {
  overflow: hidden;
  color: #64748b;
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (max-width: 860px) {
  .kpi-grid,
  .chart-grid {
    grid-template-columns: 1fr;
  }

  .panel-header {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
