import React, { useState, useRef, useEffect } from 'react'
import PropTypes from 'prop-types'
import './style.css'

const LazyImage = ({ src, alt = '', className = '', style = {}, ...props }) => {
  const [isLoaded, setIsLoaded] = useState(false)
  const [isInView, setIsInView] = useState(false)
  const [hasError, setHasError] = useState(false)
  const imgRef = useRef()

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true)
          observer.disconnect()
        }
      },
      { 
        threshold: 0.1, 
        rootMargin: '50px' // 提前50px开始加载
      }
    )
    
    if (imgRef.current) {
      observer.observe(imgRef.current)
    }
    
    return () => observer.disconnect()
  }, [])

  const handleLoad = () => {
    setIsLoaded(true)
  }

  const handleError = () => {
    setHasError(true)
    setIsLoaded(true) // 即使错误也要隐藏骨架屏
  }

  // 图片URL优化：添加格式和质量参数
  const optimizedSrc = src ? `${src}${src.includes('?') ? '&' : '?'}w=400&q=80&fm=webp` : ''

  return (
    <div 
      ref={imgRef} 
      className={`lazy-image-container ${className}`}
      style={style}
      {...props}
    >
      {!isLoaded && (
        <div className="image-skeleton">
          <div className="skeleton-shimmer"></div>
        </div>
      )}
      
      {isInView && !hasError && (
        <img
          src={optimizedSrc}
          alt={alt}
          loading="lazy"
          onLoad={handleLoad}
          onError={handleError}
          className={`lazy-image ${isLoaded ? 'loaded' : 'loading'}`}
        />
      )}
      
      {hasError && (
        <div className="image-error">
          <span>图片加载失败</span>
        </div>
      )}
    </div>
  )
}

LazyImage.propTypes = {
  src: PropTypes.string.isRequired,
  alt: PropTypes.string,
  className: PropTypes.string,
  style: PropTypes.object
}

export default LazyImage
