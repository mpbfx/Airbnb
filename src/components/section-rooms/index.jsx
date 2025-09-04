import PropTypes from 'prop-types'
import React, { memo } from 'react'

import RoomItem from '../room-item'
import VirtualizedRooms from '../virtualized-rooms'
import { RoomsWrapper } from './style'

const SectionRooms = memo((props) => {
  const { roomList = [], itemWidth, useVirtualization = false, maxItems = 8 } = props
  
  // 限制显示的项目数量（对于首页展示）
  const displayList = maxItems ? roomList.slice(0, maxItems) : roomList
  
  return (
    <RoomsWrapper>
      {useVirtualization ? (
        <VirtualizedRooms 
          roomList={displayList}
          itemWidth={itemWidth}
          containerHeight={600}
        />
      ) : (
        displayList.map(item => (
          <RoomItem 
            itemData={item} 
            itemWidth={itemWidth} 
            key={item.id}
          />
        ))
      )}
    </RoomsWrapper>
  )
})

SectionRooms.propTypes = {
  roomList: PropTypes.array,
  itemWidth: PropTypes.string,
  useVirtualization: PropTypes.bool,
  maxItems: PropTypes.number
}

export default SectionRooms