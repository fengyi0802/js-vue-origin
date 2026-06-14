<script setup>
</script>

<template>
  <section class="h-screen bg-[#0D59A7]  px-[20vw] ">
    <header
        class=" flex items-center p-10 justify-end bg-[url('/assets/jou_logo_white.jpg')]   bg-content bg-no-repeat h-1/8">
      <div class="flex flex-row items-center justify-between font-bold text-2xl">
        你要保守你心，胜过保守一切，因为一生的果效是由心发出。
      </div>
      <i class="pi pi-spin pi-cog"></i>
    </header>
    <section class="grid grid-cols-5 grid-rows-4 h-3/4 gap-2 select-none">
      <article class="grid bg-[#DD4E2E]  text-white font-bold  sm:p-4 p-2 hover:animate-bounce">
        <div class="place-self-center pi pi-user sm:text-5xl! text-3xl! "></div>
        <div class="place-self-end mx-auto font-bold sm:text-1xl!">
          个人信息
        </div>
      </article>
      <article class="   row-span-2 col-span-2 bg-[#AC0B36]  text-white p-0 hover:animate-pulse">
        <!--        <div class="place-self-stretch  pi pi-volume-up sm:text-1xl text-3xl!"></div>-->

        <!--        <div v-for="item in 1" class="mt-3">{{ item }}: 你要保守你心，胜过保守一切，因为一生的果效是由心发出。</div>-->
        <div class="h-full">
          <slot></slot>
        </div>

      </article>

      <article class="grid place-items-end bg-[#2A7AEA]  text-white font-bold sm:p-4 p-2">
        <i class="justify-self-center-safe  pi pi-envelope sm:text-5xl! text-3xl! "></i>
        <div class="justify-self-center text-center sm:text-1xl ">OA邮件</div>
      </article>

      <article class="grid place-items-end bg-[#008E1D]  text-white font-bold sm:p-4 p-2 hover:animate-spin   ">
        <i class="justify-self-center-safe  pi     pi-inbox sm:text-5xl! text-3xl "></i>
        <div class="justify-self-center sm:text-1xl hover:animate-bounce ">电子邮箱</div>
      </article>

      <article class="grid place-items-end bg-[#5B29A6]   text-white  font-bold sm:p-4 p-2 hover:animate-pulse ">
        <i class="justify-self-center-safe  pi     pi-gauge sm:text-5xl! text-3xl "></i>
        <div class="justify-self-center sm:text-1xl hover:animate-bounce ">快速通道</div>
      </article>

      <article class="grid bg-[#DD4E2E]  text-white font-bold  sm:p-4 p-2 hover:animate-bounce">
        <div class="place-self-center   pi pi-building-columns sm:text-5xl! text-3xl"></div>
        <div class="place-self-end mx-auto sm:text-1xl">
          新版科研系统
        </div>
      </article>

      <article class="grid place-items-end bg-[#2A7AEA]  text-white font-extrabold sm:p-4 p-2   hover:animate-bounce">
        <i class="justify-self-center-safe  pi pi-book sm:text-5xl! text-3xl "></i>
        <div class="justify-self-center sm:text-1xl ">图书借阅</div>
      </article>

      <article class="grid place-items-end bg-[#008E1D]  text-white font-extrabold sm:p-4 p-2   ">
        <i class="justify-self-center-safe  pi     pi-search sm:text-5xl! text-1xl "></i>
        <div class="justify-self-center sm:text-1xl hover:animate-bounce ">常用查询</div>
      </article>

      <article class="grid place-items-end bg-[#0099AA]  text-white font-extrabold sm:p-4 p-2   ">
        <i class="justify-self-center-safe  pi pi-th-large sm:text-5xl! text-1xl "></i>
        <div class="justify-self-center sm:text-1xl hover:animate-bounce ">正方教务</div>
      </article>

      <article class="grid place-items-end bg-[#2A7AEA]  text-white font-extrabold sm:p-4 p-2   hover:animate-bounce">
        <i class="justify-self-center-safe  pi pi-users sm:text-5xl! text-1xl "></i>
        <div class="justify-self-center sm:text-1xl ">人事系统</div>
      </article>

      <article class="grid place-items-end bg-[#81459C]  text-white font-extrabold sm:p-4 p-2   hover:animate-bounce">
        <i class="justify-self-center-safe  pi pi-hammer sm:text-5xl! text-1xl "></i>
        <div class="justify-self-center sm:hidden] ">实践教学综合平台</div>
      </article>

      <article class="grid place-items-end bg-[#0099AA]  text-white font-extrabold sm:p-4 p-2   ">
        <i class="justify-self-center-safe  pi pi-wave-pulse sm:text-4xl! text-1xl "></i>
        <div class="justify-self-center sm:text-1xl hover:animate-bounce ">工作流</div>
      </article>

      <article class="grid place-items-end bg-[#2A7AEA]  text-white font-extrabold sm:p-4 p-2   hover:animate-bounce">
        <i class="justify-self-center-safe  pi pi-wallet sm:text-5xl! text-1xl "></i>
        <div class="justify-self-center sm:text-1xl ">财务系统</div>
      </article>

      <article class="grid place-items-end bg-[#F68A2B]  text-white font-extrabold sm:p-4 p-2   hover:animate-bounce">
        <i class="justify-self-center-safe  pi pi-id-card sm:text-5xl! text-1xl "></i>
        <div class="justify-self-center sm:text-1xl ">研究生系统</div>
      </article>

      <article class="grid place-items-end bg-[#AC0B36]  text-white font-extrabold sm:p-4 p-2   hover:animate-bounce">
        <i class="justify-self-center-safe  pi pi-wallet sm:text-5xl! text-1xl "></i>
        <div class="justify-self-center sm:text-1xl ">学工系统</div>
      </article>

      <article class="grid place-items-end bg-[#0099AA]  text-white font-extrabold sm:p-4 p-2   ">
        <i class="justify-self-center-safe  pi pi-slack sm:text-5xl! text-1xl "></i>
        <div class="justify-self-center sm:text-1xl hover:animate-bounce ">在线课堂</div>
      </article>

      <article class="grid place-items-end bg-[#0099AA]  text-white font-extrabold sm:p-4 p-2   ">
        <i class="justify-self-center-safe  pi pi-desktop sm:text-5xl! text-1xl "></i>
        <div class="justify-self-center sm:text-1xl hover:animate-bounce ">
          大数据分析决策系统
        </div>
      </article>
      <!--      <article v-for="item in 3" class="border grid border-amber-500 place-items-center">{{ item }}</article>-->


    </section>
    <footer class="h-1/8  text-center text-white text-[12px] p-10">
      <div>江苏海洋大学 @ 版权所有 地址：江苏省连云港市苍梧路59号</div>

      <div>电话：0518-85895000 邮编:222005</div>
    </footer>
  </section>

</template>

<style scoped>

</style>