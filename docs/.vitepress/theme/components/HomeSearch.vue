<template>
  <form class="home-search" action="/devices/" method="get" role="search">
    <label for="home-device-search">Search the device index</label>
    <div><input id="home-device-search" name="q" type="search" placeholder="Try a device, model or kernel" autocomplete="off"><button type="submit">Find device <span aria-hidden="true">→</span></button></div>
    <p>Search by model number, codename, build, kernel or tool.</p>
    <p class="home-search-examples">
      <span>Popular:</span>
      <a href="/devices/?q=Galaxy+S24">Galaxy S24</a>
      <a href="/devices/?q=Pixel+10">Pixel 10</a>
      <a href="/devices/?q=SM-S928B">SM-S928B</a>
      <a href="/devices/?q=6.6.98">kernel 6.6.98</a>
    </p>
  </form>
</template>
