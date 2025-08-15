import React, { useState } from 'react';
import StopItem from './StopItem';

function StopList({ stops, onRemoveStop, onReorderStops }) {
  const [draggedItemIndex, setDraggedItemIndex] = useState(null);

  const handleDragStart = (index) => {
    setDraggedItemIndex(index);
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    if (draggedItemIndex === null) return;
    if (draggedItemIndex === index) return;

    const newStops = [...stops];
    const draggedItem = newStops[draggedItemIndex];
    
    // Remove the dragged item
    newStops.splice(draggedItemIndex, 1);
    // Insert it at the new position
    newStops.splice(index, 0, draggedItem);
    
    // Update the dragged item index
    setDraggedItemIndex(index);
    // Update the stops order
    onReorderStops(newStops);
  };

  const handleDragEnd = () => {
    setDraggedItemIndex(null);
  };

  return (
    <div className="stop-list">
      <h3>Your Stops ({stops.length})</h3>
      {stops.length === 0 ? (
        <p>No stops added yet. Use the search box above to add stops.</p>
      ) : (
        stops.map((stop, index) => (
          <div
            key={stop.id}
            draggable
            onDragStart={() => handleDragStart(index)}
            onDragOver={(e) => handleDragOver(e, index)}
            onDragEnd={handleDragEnd}
          >
            <StopItem
              stop={stop}
              index={index}
              onRemove={() => onRemoveStop(stop.id)}
            />
          </div>
        ))
      )}
    </div>
  );
}

export default StopList;