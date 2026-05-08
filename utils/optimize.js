/**
 * 防抖函数：在事件被触发 n 秒后再执行回调，如果在这 n 秒内又被触发，则重新计时。
 */
function debounce(fn, delay = 300) {
  let timer = null;
  return function(...args) {
    if (timer) clearTimeout(timer); // 如果有待执行的任务，直接取消
    timer = setTimeout(() => {      // 开启新计时
      fn.apply(this, args);        // 确保 this 指向正确，并传递参数
    }, delay);
  };
}

/**
 * 节流函数：规定在一个单位时间内，只能触发一次函数。如果这个单位时间内触发多次函数，只有一次生效。
 */
function throttle(fn, delay = 100) {
  let lastTime = 0;
  return function(...args) {
    const now = Date.now();
    if (now - lastTime >= delay) { // 判断距离上次执行的时间是否超过了延迟时间
      lastTime = now;
      fn.apply(this, args);
    }
  };
}

export { debounce, throttle };