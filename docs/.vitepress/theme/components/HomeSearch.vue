<template>
  <form class="home-search" action="/devices/" method="get" role="search">
    <label for="home-device-search">Search the device index</label>
    <div><input id="home-device-search" name="q" type="search" placeholder="Try a device, model or kernel" autocomplete="off"><button type="submit">Find device <span aria-hidden="true">→</span></button></div>
    <p>Search by model number, codename, build, kernel or tool.</p>
  </form>
</template>
