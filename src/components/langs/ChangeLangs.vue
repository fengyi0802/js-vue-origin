<script setup>

import {useI18n} from 'vue-i18n';
import SelectButton from 'primevue/selectbutton';
import {languages} from "../../langs/i18n/index.js";

const {locale} = useI18n();

// function changeLanguage(lang) {
//   locale.value = lang;
// }

</script>
<template>
  <section class="text-blue-500">

<!--    <button @click="changeLanguage('zh-CN')">-->
<!--      中文-->
<!--    </button>-->
<!--    <hr>-->
<!--    <button @click="changeLanguage('en-US')">-->
<!--      English-->
<!--    </button>-->

      <SelectButton
          v-model="locale"
          :options="languages"
          optionLabel="label"
          optionValue="value"
          placeholder="Select a language"
          checkmark
          :highlightOnSelect="true"
      />
  </section>
</template>

<style scoped>
</style>