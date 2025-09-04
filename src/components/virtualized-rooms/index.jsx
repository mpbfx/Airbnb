import React, { memo, useMemo } from 'react'
import PropTypes from 'prop-types'
import { List } from 'react-window'
import RoomItem from '../room-item'
import './style.css'

const VirtualizedRooms = memo((props) => {
  const { roomList = [], itemWidth = "25%", containerHeight = 600 } = props
  
  // 计算每行显示的项目数
  const itemsPerRow = useMemo(() => {
    const widthPercent = parseFloat(itemWidth)
    return Math.floor(100 / widthPercent)
  }, [itemWidth])
  
  // 计算行数
  const rowCount = Math.ceil(roomList.length / itemsPerRow)
  
  // 单行高度（根据设计调整）
  const rowHeight = 350
  
  // 决定是否使用虚拟化：
  // 1. 列表长度超过20项
  // 2. 预期行数超过5行
  const shouldVirtualize = roomList.length > 20 || rowCount > 5
  
  // 渲染单行
  const Row = ({ index, style }) => {
    const startIndex = index * itemsPerRow
    const endIndex = Math.min(startIndex + itemsPerRow, roomList.length)
    const items = roomList.slice(startIndex, endIndex)
    
    return (
      <div style={style} className="virtualized-row">
        {items.map(item => (
          <div 
            key={item.id} 
            className="virtualized-item"
            style={{ 
              width: itemWidth,
              padding: '0 8px'
            }}
          >
            <RoomItem 
              itemData={item} 
              itemWidth="100%"
            />
          </div>
        ))}
      </div>
    )
  }
  
  // 普通渲染（不虚拟化）
  const NormalRender = () => (
    <div className="normal-rooms-grid" style={{ 
      display: 'flex', 
      flexWrap: 'wrap',
      gap: '16px'
    }}>
      {roomList.map(item => (
        <div 
          key={item.id}
          style={{ 
            width: `calc(${itemWidth} - 16px)`,
            minWidth: '250px'
          }}
        >
          <RoomItem 
            itemData={item} 
            itemWidth="100%"
          />
        </div>
      ))}
    </div>
  )
  
  // 如果不需要虚拟化，直接返回普通渲染
  if (!shouldVirtualize) {
    return <NormalRender />
  }
  
  // 使用虚拟化渲染
  return (
    <div className="virtualized-rooms-container">
      <List
        height={Math.min(containerHeight, rowCount * rowHeight)}
        itemCount={rowCount}
        itemSize={rowHeight}
        overscanCount={2}
      >
        {Row}
      </List>
    </div>
  )
})

VirtualizedRooms.propTypes = {
  roomList: PropTypes.array.isRequired,
  itemWidth: PropTypes.string,
  containerHeight: PropTypes.number
}

export default VirtualizedRooms
