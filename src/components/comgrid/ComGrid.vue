<script setup>

</script>

<template>
  <section class="grid grid-cols-4 grid-rows-3 gap-1 text-red-600 select-none">
    <!-- 第一列：占 3 行 -->
    <div class="col-start-1 row-start-1 row-span-3 col-span-2 bg-blue-200 p-4">
      第一列（row-span-3 col-span-2）
    </div>

    <!-- 第二列：上面占 2 行 -->
    <div class="col-start-3 row-start-1 row-span-2 bg-green-200 p-4">
      第二列上（row-span-2）
    </div>

    <!-- 第二列：下面占 1 行 -->
    <div class="col-start-3 row-start-3 bg-green-300 p-4">
      第二列下（row-start-3）
    </div>

    <!-- 第三列：每行一个元素 -->
    <div class="col-start-4 row-start-1 bg-orange-200 p-4">
      第三列第 1 行
    </div>
    <div class="col-start-4 row-start-2 bg-orange-300 p-4">
      第三列第 2 行
    </div>
    <div class="col-start-4 row-start-3 bg-orange-400 p-4">
      第三列第 3 行
    </div>
  </section>
</template>

<style scoped>

</style>