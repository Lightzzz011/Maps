import React from 'react';

function StopItem({ stop, index, onRemove }) {
  return (
    <div className={`stop-item ${stop.type}`}>
      <div className="stop-info">
        <span className="stop-number">{index + 1}.</span>
        <div>
          <strong>{stop.name}</strong>
          <p>{stop.address}</p>
          {stop.notes && <small>{stop.notes}</small>}
        </div>
      </div>
      <div className="stop-actions">
        <span className="drag-handle">☰</span>
        <button className="btn btn-danger" onClick={onRemove}>
          ✕
        </button>
      </div>
    </div>
  );
}

export default StopItem;