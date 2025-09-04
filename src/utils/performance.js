// 性能监控工具
export class PerformanceMonitor {
  constructor() {
    this.marks = new Map()
    this.measures = new Map()
    this.isSupported = 'performance' in window && 'mark' in window.performance
  }

  // 标记性能时间点
  mark(name) {
    if (!this.isSupported) return
    
    const timestamp = performance.now()
    this.marks.set(name, timestamp)
    performance.mark(name)
    
    return timestamp
  }

  // 测量两个时间点之间的时间
  measure(name, startMark, endMark) {
    if (!this.isSupported) return 0
    
    try {
      performance.measure(name, startMark, endMark)
      const measure = performance.getEntriesByName(name, 'measure')[0]
      const duration = measure ? measure.duration : 0
      
      this.measures.set(name, duration)
      return duration
    } catch (error) {
      console.warn('Performance measure failed:', error)
      return 0
    }
  }

  // 获取页面加载性能指标
  getPageMetrics() {
    if (!this.isSupported) return {}
    
    const navigation = performance.getEntriesByType('navigation')[0]
    if (!navigation) return {}
    
    return {
      // DNS查询时间
      dnsLookup: navigation.domainLookupEnd - navigation.domainLookupStart,
      // TCP连接时间
      tcpConnect: navigation.connectEnd - navigation.connectStart,
      // 首字节时间
      ttfb: navigation.responseStart - navigation.requestStart,
      // DOM解析时间
      domParse: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
      // 页面完全加载时间
      pageLoad: navigation.loadEventEnd - navigation.loadEventStart,
      // 总加载时间
      totalTime: navigation.loadEventEnd - navigation.navigationStart
    }
  }

  // 获取资源加载性能
  getResourceMetrics() {
    if (!this.isSupported) return []
    
    const resources = performance.getEntriesByType('resource')
    return resources.map(resource => ({
      name: resource.name,
      type: this.getResourceType(resource.name),
      duration: resource.duration,
      size: resource.transferSize || 0,
      cached: resource.transferSize === 0 && resource.decodedBodySize > 0
    }))
  }

  // 获取Core Web Vitals指标
  getCoreWebVitals() {
    return new Promise((resolve) => {
      const metrics = {}
      
      // LCP (Largest Contentful Paint)
      if ('PerformanceObserver' in window) {
        try {
          const lcpObserver = new PerformanceObserver((list) => {
            const entries = list.getEntries()
            const lastEntry = entries[entries.length - 1]
            metrics.lcp = lastEntry.startTime
            lcpObserver.disconnect()
          })
          lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] })
        } catch (e) {
          console.warn('LCP measurement not supported')
        }

        // FID (First Input Delay) 
        try {
          const fidObserver = new PerformanceObserver((list) => {
            const entries = list.getEntries()
            entries.forEach(entry => {
              metrics.fid = entry.processingStart - entry.startTime
            })
            fidObserver.disconnect()
          })
          fidObserver.observe({ entryTypes: ['first-input'] })
        } catch (e) {
          console.warn('FID measurement not supported')
        }

        // CLS (Cumulative Layout Shift)
        try {
          let clsValue = 0
          const clsObserver = new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              if (!entry.hadRecentInput) {
                clsValue += entry.value
              }
            }
            metrics.cls = clsValue
          })
          clsObserver.observe({ entryTypes: ['layout-shift'] })
        } catch (e) {
          console.warn('CLS measurement not supported')
        }
      }

      // FCP (First Contentful Paint)
      try {
        const paintEntries = performance.getEntriesByType('paint')
        const fcpEntry = paintEntries.find(entry => entry.name === 'first-contentful-paint')
        if (fcpEntry) {
          metrics.fcp = fcpEntry.startTime
        }
      } catch (e) {
        console.warn('FCP measurement not supported')
      }

      setTimeout(() => resolve(metrics), 3000) // 等待3秒收集指标
    })
  }

  // 监控长任务
  observeLongTasks(threshold = 100) {
    if (!('PerformanceObserver' in window)) return

    try {
      const longTaskObserver = new PerformanceObserver((list) => {
        const longTasks = list.getEntries()
        longTasks.forEach(task => {
          // 仅报告超过阈值的长任务
          if (task.duration > threshold) {
            console.warn(`Long task detected: ${task.duration.toFixed(2)}ms`, {
              startTime: task.startTime.toFixed(2),
              duration: task.duration.toFixed(2),
              name: task.name,
              attribution: task.attribution || []
            })
          }
        })
      })
      longTaskObserver.observe({ entryTypes: ['longtask'] })
    } catch (e) {
      console.warn('Long task monitoring not supported')
    }
  }

  // 获取资源类型
  getResourceType(url) {
    if (url.match(/\.(css)$/)) return 'stylesheet'
    if (url.match(/\.(js)$/)) return 'script'
    if (url.match(/\.(png|jpg|jpeg|gif|webp|svg)$/)) return 'image'
    if (url.match(/\.(woff|woff2|ttf|eot)$/)) return 'font'
    return 'other'
  }

  // 输出性能报告
  async generateReport() {
    const pageMetrics = this.getPageMetrics()
    const resourceMetrics = this.getResourceMetrics()
    const coreWebVitals = await this.getCoreWebVitals()
    
    const report = {
      timestamp: new Date().toISOString(),
      pageMetrics,
      coreWebVitals,
      resourceSummary: this.summarizeResources(resourceMetrics),
      recommendations: this.generateRecommendations(pageMetrics, coreWebVitals)
    }

    console.group('🚀 Performance Report')
    console.table(pageMetrics)
    console.table(coreWebVitals)
    console.log('Recommendations:', report.recommendations)
    console.groupEnd()

    return report
  }

  // 总结资源使用情况
  summarizeResources(resources) {
    const summary = {}
    resources.forEach(resource => {
      if (!summary[resource.type]) {
        summary[resource.type] = { count: 0, totalSize: 0, totalDuration: 0 }
      }
      summary[resource.type].count++
      summary[resource.type].totalSize += resource.size
      summary[resource.type].totalDuration += resource.duration
    })
    return summary
  }

  // 生成优化建议
  generateRecommendations(pageMetrics, coreWebVitals) {
    const recommendations = []

    if (coreWebVitals.lcp && coreWebVitals.lcp > 2500) {
      recommendations.push('LCP过高，考虑优化最大内容绘制元素（图片、视频等）')
    }

    if (coreWebVitals.fid && coreWebVitals.fid > 100) {
      recommendations.push('FID过高，考虑减少JavaScript执行时间')
    }

    if (coreWebVitals.cls && coreWebVitals.cls > 0.1) {
      recommendations.push('CLS过高，检查布局偏移问题')
    }

    if (pageMetrics.ttfb && pageMetrics.ttfb > 600) {
      recommendations.push('TTFB过高，考虑优化服务器响应时间')
    }

    return recommendations
  }
}

// 创建全局性能监控实例
export const performanceMonitor = new PerformanceMonitor()

// 自动开始长任务监控 - 仅在开发环境报告>100ms的任务
if (process.env.NODE_ENV === 'development') {
  performanceMonitor.observeLongTasks(100)
}
