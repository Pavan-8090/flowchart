import React, { useState } from 'react';
import { useFlowchart } from '../../context/FlowchartContext';
import './Connection.css';

function Connection({ connection, nodes }) {
  const [isEditingLabel, setIsEditingLabel] = useState(false);
  const [labelText, setLabelText] = useState(connection.label || '');
  const { selectedConnection, selectConnection, updateConnection, zoom, pan } = useFlowchart();
  
  const fromNode = nodes.find(n => n.id === connection.from);
  const toNode = nodes.find(n => n.id === connection.to);
  
  if (!fromNode || !toNode) return null;

  const isSelected = selectedConnection === connection.id;

  // Smart routing - avoid overlapping nodes
  const getConnectionPoints = () => {
    const fromX = fromNode.x + fromNode.width / 2;
    const fromY = fromNode.y + fromNode.height / 2;
    const toX = toNode.x + toNode.width / 2;
    const toY = toNode.y + toNode.height / 2;

    // Check for obstacles (other nodes)
    const obstacles = nodes.filter(n => n.id !== fromNode.id && n.id !== toNode.id);
    let pathPoints = [];

    // Simple orthogonal routing
    const midX = (fromX + toX) / 2;
    const midY = (fromY + toY) / 2;

    // Check if direct path is clear
    const directPathClear = !obstacles.some(obs => {
      const obsWidth = obs.width || 120;
      const obsHeight = obs.height || 70;
      const obsLeft = obs.x;
      const obsRight = obs.x + obsWidth;
      const obsTop = obs.y;
      const obsBottom = obs.y + obsHeight;
      return (midX >= obsLeft && midX <= obsRight && midY >= obsTop && midY <= obsBottom);
    });

    if (directPathClear) {
      pathPoints = [
        { x: fromX, y: fromY },
        { x: midX, y: fromY },
        { x: midX, y: toY },
        { x: toX, y: toY }
      ];
    } else {
      // Use curved path
      pathPoints = [
        { x: fromX, y: fromY },
        { x: fromX + (toX - fromX) * 0.5, y: fromY },
        { x: toX - (toX - fromX) * 0.5, y: toY },
        { x: toX, y: toY }
      ];
    }

    return pathPoints;
  };

  const pathPoints = getConnectionPoints();
  const scaledPoints = pathPoints.map(p => ({
    x: (p.x * zoom) + pan.x,
    y: (p.y * zoom) + pan.y
  }));

  // Create path
  let path = `M ${scaledPoints[0].x} ${scaledPoints[0].y}`;
  if (scaledPoints.length === 4) {
    // Orthogonal
    path += ` L ${scaledPoints[1].x} ${scaledPoints[1].y}`;
    path += ` L ${scaledPoints[2].x} ${scaledPoints[2].y}`;
    path += ` L ${scaledPoints[3].x} ${scaledPoints[3].y}`;
  } else if (scaledPoints.length >= 4) {
    // Curved
    const cp1x = scaledPoints[1].x;
    const cp1y = scaledPoints[1].y;
    const cp2x = scaledPoints[2].x;
    const cp2y = scaledPoints[2].y;
    path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${scaledPoints[scaledPoints.length - 1].x} ${scaledPoints[scaledPoints.length - 1].y}`;
  }

  const midIndex = Math.floor(scaledPoints.length / 2);
  const labelX = scaledPoints[midIndex]?.x || (scaledPoints[0].x + scaledPoints[scaledPoints.length - 1].x) / 2;
  const labelY = scaledPoints[midIndex]?.y || (scaledPoints[0].y + scaledPoints[scaledPoints.length - 1].y) / 2;

  const handleLabelSave = () => {
    updateConnection(connection.id, { label: labelText });
    setIsEditingLabel(false);
  };

  return (
    <g>
      <path
        d={path}
        className={`connection-line ${isSelected ? 'selected' : ''}`}
        stroke={connection.strokeColor || (isSelected ? '#1976d2' : '#666')}
        strokeWidth={connection.strokeWidth || (isSelected ? 3 : 2)}
        fill="none"
        markerEnd="url(#arrowhead)"
        onClick={(e) => {
          e.stopPropagation();
          selectConnection(connection.id);
        }}
      />
      {(connection.label || isSelected) && !isEditingLabel && (
        <g>
          <rect
            x={labelX - 30}
            y={labelY - 12}
            width={connection.label ? 60 : 20}
            height={24}
            fill="white"
            stroke="#1976d2"
            strokeWidth={isSelected ? 2 : 1}
            rx="4"
            className="connection-label-bg"
          />
          {connection.label ? (
            <text
              x={labelX}
              y={labelY}
              className="connection-label"
              textAnchor="middle"
              dominantBaseline="middle"
              onClick={(e) => {
                e.stopPropagation();
                setIsEditingLabel(true);
                selectConnection(connection.id);
              }}
            >
              {connection.label}
            </text>
          ) : isSelected && (
            <text
              x={labelX}
              y={labelY}
              className="connection-label-add"
              textAnchor="middle"
              dominantBaseline="middle"
              onClick={(e) => {
                e.stopPropagation();
                setIsEditingLabel(true);
                selectConnection(connection.id);
              }}
            >
              + Add Label
            </text>
          )}
        </g>
      )}
      {isEditingLabel && isSelected && (
        <foreignObject x={labelX - 50} y={labelY - 15} width="100" height="30">
          <input
            type="text"
            value={labelText}
            onChange={(e) => setLabelText(e.target.value)}
            onBlur={handleLabelSave}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleLabelSave();
              if (e.key === 'Escape') {
                setLabelText(connection.label || '');
                setIsEditingLabel(false);
              }
            }}
            autoFocus
            style={{
              padding: '4px 8px',
              border: '2px solid #1976d2',
              borderRadius: '4px',
              fontSize: '12px',
              outline: 'none',
              width: '100%'
            }}
          />
        </foreignObject>
      )}
    </g>
  );
}

export default Connection;

