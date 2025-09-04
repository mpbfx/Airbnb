import { getHomeDiscountData, getHomeGoodPriceData, getHomeHighScoreData, getHomeHotRecommendData, getHomeLongforData, getHomePlusData } from '@/services'
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'

export const fetchHomeDataAction = createAsyncThunk(
  "fetchdata", 
  async (payload, { dispatch, getState }) => {
    try {
      // 检查缓存
      const cacheKey = 'homeData'
      const cached = sessionStorage.getItem(cacheKey)
      
      if (cached) {
        const cachedData = JSON.parse(cached)
        if (Date.now() - cachedData.timestamp < 300000) { // 5分钟缓存
          // 使用缓存数据
          Object.keys(cachedData.data).forEach(key => {
            if (cachedData.data[key] && Object.keys(cachedData.data[key]).length > 0) {
              switch(key) {
                case 'goodPrice':
                  dispatch(changeGoodPriceInfoAction(cachedData.data[key]))
                  break
                case 'highScore':
                  dispatch(changeHighScoreInfoAction(cachedData.data[key]))
                  break
                case 'discount':
                  dispatch(changeDiscountInfoAction(cachedData.data[key]))
                  break
                case 'recommend':
                  dispatch(changeRecommendInfoAction(cachedData.data[key]))
                  break
                case 'longfor':
                  dispatch(changeLongforInfoAction(cachedData.data[key]))
                  break
                case 'plus':
                  dispatch(changePlusInfoAction(cachedData.data[key]))
                  break
              }
            }
          })
          return cachedData.data
        }
      }

      // 优先级请求：首屏关键数据优先
      const priorityPromises = [
        getHomeGoodPriceData().catch(err => ({ error: true, type: 'goodPrice' })),
        getHomeHighScoreData().catch(err => ({ error: true, type: 'highScore' }))
      ]
      
      // 先加载关键数据
      const priorityResults = await Promise.allSettled(priorityPromises)
      const cacheData = {}
      
      // 处理优先级数据
      priorityResults.forEach((result, index) => {
        if (result.status === 'fulfilled' && !result.value.error) {
          if (index === 0) {
            dispatch(changeGoodPriceInfoAction(result.value))
            cacheData.goodPrice = result.value
          } else if (index === 1) {
            dispatch(changeHighScoreInfoAction(result.value))
            cacheData.highScore = result.value
          }
        }
      })

      // 后台加载次要数据
      const secondaryPromises = [
        getHomeDiscountData().catch(err => ({ error: true, type: 'discount' })),
        getHomeHotRecommendData().catch(err => ({ error: true, type: 'recommend' })),
        getHomeLongforData().catch(err => ({ error: true, type: 'longfor' })),
        getHomePlusData().catch(err => ({ error: true, type: 'plus' }))
      ]

      Promise.allSettled(secondaryPromises).then(results => {
        results.forEach((result, index) => {
          if (result.status === 'fulfilled' && !result.value.error) {
            switch(index) {
              case 0:
                dispatch(changeDiscountInfoAction(result.value))
                cacheData.discount = result.value
                break
              case 1:
                dispatch(changeRecommendInfoAction(result.value))
                cacheData.recommend = result.value
                break
              case 2:
                dispatch(changeLongforInfoAction(result.value))
                cacheData.longfor = result.value
                break
              case 3:
                dispatch(changePlusInfoAction(result.value))
                cacheData.plus = result.value
                break
            }
          }
        })
        
        // 缓存所有数据
        sessionStorage.setItem(cacheKey, JSON.stringify({
          timestamp: Date.now(),
          data: cacheData
        }))
      })

      return cacheData
    } catch (error) {
      console.error('Failed to fetch home data:', error)
      throw error
    }
  }
)


const homeSlice = createSlice({
  name: "home",
  initialState: {
    goodPriceInfo: {},
    highScoreInfo: {},
    discountInfo: {},
    recommendInfo: {},
    longforInfo: {},
    plusInfo: {}
  },
  reducers: {
    changeGoodPriceInfoAction(state, { payload }) {
      state.goodPriceInfo = payload
    },
    changeHighScoreInfoAction(state, { payload }) {
      state.highScoreInfo = payload
    },
    changeDiscountInfoAction(state, { payload }) {
      state.discountInfo = payload
    },
    changeRecommendInfoAction(state, { payload }) {
      state.recommendInfo = payload
    },
    changeLongforInfoAction(state, { payload }) {
      state.longforInfo = payload
    },
    changePlusInfoAction(state, { payload }) {
      state.plusInfo = payload
    }
  },
  extraReducers: {
    // [fetchHomeDataAction.fulfilled](state, { payload }) {
    //   state.goodPriceInfo = payload
    // }
  }
})

export const { 
  changeGoodPriceInfoAction, 
  changeHighScoreInfoAction,
  changeDiscountInfoAction,
  changeRecommendInfoAction,
  changeLongforInfoAction,
  changePlusInfoAction
} = homeSlice.actions

export default homeSlice.reducer
