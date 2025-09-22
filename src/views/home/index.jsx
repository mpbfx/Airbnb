import React, { memo, useEffect, useState, lazy, Suspense } from 'react'
import { shallowEqual, useDispatch, useSelector } from 'react-redux'

import { fetchHomeDataAction } from '@/store/modules/home'
import HomeBanner from './c-cpns/home-banner'
import { HomeWrapper } from './style'
import HomeSectionV1 from './c-cpns/home-section-v1'
import { isEmptyO } from '@/utils'
import { changeHeaderConfigAction } from '@/store/modules/main'
// 已移除手动性能监控

// 懒加载次要组件
const HomeSectionV2 = lazy(() => import('./c-cpns/home-section-v2'))
const HomeLongfor = lazy(() => import('./c-cpns/home-longfor'))  
const HomeSectionV3 = lazy(() => import('./c-cpns/home-section-v3'))

const Home = memo(() => {
  const [showSecondary, setShowSecondary] = useState(false)
  
  /** 从redux中获取数据 */
  const { goodPriceInfo, highScoreInfo, discountInfo, recommendInfo, longforInfo, plusInfo } = useSelector((state) => ({
    goodPriceInfo: state.home.goodPriceInfo,
    highScoreInfo: state.home.highScoreInfo,
    discountInfo: state.home.discountInfo,
    recommendInfo: state.home.recommendInfo,
    longforInfo: state.home.longforInfo,
    plusInfo: state.home.plusInfo
  }), shallowEqual)

  /** 派发异步的事件: 发送网络请求 */
  const dispatch = useDispatch()
  
  useEffect(() => {
    // 页面初始化：开始加载首页数据
    dispatch(fetchHomeDataAction("xxxx"))
    dispatch(changeHeaderConfigAction({ isFixed: true, topAlpha: true }))
  }, [dispatch])

  // 优化渲染策略：关键内容渲染后延迟加载次要内容
  useEffect(() => {
    if (isEmptyO(goodPriceInfo) || isEmptyO(highScoreInfo)) {
      const timer = setTimeout(() => {
        setShowSecondary(true)
      }, 100) // 延迟100ms加载次要内容
      return () => clearTimeout(timer)
    }
  }, [goodPriceInfo, highScoreInfo])

  // 加载状态组件
  const LoadingSection = () => (
    <div style={{ 
      height: '200px', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      color: '#999'
    }}>
      加载中...
    </div>
  )

  return (
    <HomeWrapper>
      <HomeBanner/>
      <div className='content'>
        {/* 优先渲染关键内容 - 首屏必要数据 */}
        {isEmptyO(goodPriceInfo) && <HomeSectionV1 infoData={goodPriceInfo}/>}
        {isEmptyO(highScoreInfo) && <HomeSectionV1 infoData={highScoreInfo}/>}
        
        {/* 延迟渲染次要内容 - 减少首屏阻塞 */}
        {showSecondary && (
          <Suspense fallback={<LoadingSection />}>
            {isEmptyO(discountInfo) && <HomeSectionV2 infoData={discountInfo}/>}
            {isEmptyO(recommendInfo) && <HomeSectionV2 infoData={recommendInfo}/>}
            {isEmptyO(longforInfo) && <HomeLongfor infoData={longforInfo}/>}
            {isEmptyO(plusInfo) && <HomeSectionV3 infoData={plusInfo}/>}
          </Suspense>
        )}
      </div>
    </HomeWrapper>
  )
})

export default Home
