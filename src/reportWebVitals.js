import { getCLS, getFCP, getFID, getLCP, getTTFB } from 'web-vitals'

/**
 * 使用 web-vitals 采集核心网页指标（Core Web Vitals）。
 * 传入回调函数以获取每一项指标（如 CLS/FID/LCP/FCP/TTFB）。
 *
 * @param {(metric: import('web-vitals').Metric) => void} onPerfEntry 指标回调
 */
const reportWebVitals = (onPerfEntry) => {
  if (!onPerfEntry || typeof onPerfEntry !== 'function') return

  try {
    getCLS(onPerfEntry)
    getFID(onPerfEntry)
    getLCP(onPerfEntry)
    getFCP(onPerfEntry)
    getTTFB(onPerfEntry)
  } catch (e) {
    // Silently ignore to avoid breaking the app if the environment lacks support
  }
}

export default reportWebVitals


