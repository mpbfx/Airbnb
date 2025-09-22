import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from "react-router-dom"
import { Provider } from "react-redux"
import { ThemeProvider } from 'styled-components'

import App from '@/App'
import "normalize.css"
import "antd/dist/antd.less"
import "./assets/css/index.less"
import store from './store'
import theme from './assets/theme'
import reportWebVitals from './reportWebVitals'

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <Provider store={store}>
    <ThemeProvider theme={theme}>
      <HashRouter>
        <App/>
      </HashRouter>
    </ThemeProvider>
  </Provider>
);

// In development, log web vitals to the console; in production, you can send to analytics
if (process.env.NODE_ENV === 'development') {
  reportWebVitals((metric) => {
    // eslint-disable-next-line no-console
    console.log(`[网页核心指标] ${metric.name}: ${Math.round(metric.value)}ms`, metric)
  })
}
