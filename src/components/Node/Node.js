import React, { useState, useRef, useEffect } from 'react';
import { useFlowchart } from '../../context/FlowchartContext';
import './Node.css';

function Node({ node, onNodeClick, onConnectionStart, onConnectionEnd, zoom, pan }) {
  const nodeRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(node.text);
  const [hoveredPoint, setHoveredPoint] = useState(null);
  const mouseDownPosRef = useRef({ x: 0, y: 0 });
  const hasMovedRef = useRef(false);
  const isMouseDownRef = useRef(false);
  
  const {
    selectedNode,
    selectedNodes,
    selectNode,
    selectNodes,
    updateNode,
    snapToGrid,
    gridSize
  } = useFlowchart();

  const isSelected = selectedNode === node.id || selectedNodes.includes(node.id);

  // Get connection point position
  const getConnectionPointPosition = (point) => {
    const rect = nodeRef.current.getBoundingClientRect();
    const container = nodeRef.current.closest('.canvas-container');
    if (!container) return { x: 0, y: 0 };
    
    const containerRect = container.getBoundingClientRect();
    let x, y;
    
    switch (point) {
      case 'top':
        x = rect.left + rect.width / 2 - containerRect.left;
        y = rect.top - containerRect.top;
        break;
      case 'bottom':
        x = rect.left + rect.width / 2 - containerRect.left;
        y = rect.bottom - containerRect.top;
        break;
      case 'left':
        x = rect.left - containerRect.left;
        y = rect.top + rect.height / 2 - containerRect.top;
        break;
      case 'right':
        x = rect.right - containerRect.left;
        y = rect.top + rect.height / 2 - containerRect.top;
        break;
      default:
        x = rect.left + rect.width / 2 - containerRect.left;
        y = rect.top + rect.height / 2 - containerRect.top;
    }
    
    return { x, y };
  };

  // Handle connection point mouse down
  const handleConnectionPointDown = (e, point) => {
    e.stopPropagation();
    const position = getConnectionPointPosition(point);
    if (onConnectionStart) {
      onConnectionStart(node.id, point, position);
    }
  };

  // Handle connection point mouse up (when dragging ends on this point)
  const handleConnectionPointUp = (e, point) => {
    e.stopPropagation();
    // This will be handled by Canvas mouseup handler
  };

  // Handle drag
  const handleMouseDown = (e) => {
    if (e.target.classList.contains('connection-point')) {
      handleConnectionPointDown(e, e.target.dataset.point);
      return;
    }
    
    e.stopPropagation();
    
    // Store initial mouse position
    mouseDownPosRef.current = { x: e.clientX, y: e.clientY };
    hasMovedRef.current = false;
    isMouseDownRef.current = true;
    
    const rect = nodeRef.current.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
    
    // Select node immediately on mouse down
    if (e.ctrlKey || e.metaKey) {
      if (selectedNodes.includes(node.id)) {
        selectNodes(selectedNodes.filter(id => id !== node.id));
      } else {
        selectNodes([...selectedNodes, node.id]);
      }
    } else {
      selectNode(node.id);
    }
    
    // Don't set dragging immediately - wait for mouse movement
  };

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isMouseDownRef.current) return;
      
      // Check if mouse has moved significantly (more than 5px)
      const dx = Math.abs(e.clientX - mouseDownPosRef.current.x);
      const dy = Math.abs(e.clientY - mouseDownPosRef.current.y);
      
      if (dx > 5 || dy > 5) {
        hasMovedRef.current = true;
        if (!isDragging) {
          setIsDragging(true);
        }
      }
      
      if (isDragging && hasMovedRef.current) {
        const container = nodeRef.current.closest('.canvas-container');
        if (container) {
          const rect = container.getBoundingClientRect();
          let newX = (e.clientX - rect.left - pan.x) / zoom - dragOffset.x / zoom;
          let newY = (e.clientY - rect.top - pan.y) / zoom - dragOffset.y / zoom;
          
          // Snap to grid
          if (snapToGrid) {
            newX = Math.round(newX / gridSize) * gridSize;
            newY = Math.round(newY / gridSize) * gridSize;
          }
          
          updateNode(node.id, { x: Math.max(0, newX), y: Math.max(0, newY) });
        }
      }
    };

    const handleMouseUp = () => {
      if (isDragging) {
        setIsDragging(false);
      }
      isMouseDownRef.current = false;
      hasMovedRef.current = false;
      mouseDownPosRef.current = { x: 0, y: 0 };
    };

    // Always listen for mouse events
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragOffset, zoom, pan, node.id, updateNode, snapToGrid, gridSize]);

  // Handle click
  const handleClick = (e) => {
    e.stopPropagation();
    // Only trigger click if we didn't drag
    if (!hasMovedRef.current && !isDragging) {
      // Ensure node is selected
      if (!isSelected) {
        selectNode(node.id);
      }
      if (onNodeClick) {
        onNodeClick(node.id);
      }
    }
  };

  // Handle double click to edit
  const handleDoubleClick = (e) => {
    e.stopPropagation();
    setIsEditing(true);
    setEditText(node.text);
  };

  // Handle text edit
  const handleTextSave = () => {
    updateNode(node.id, { text: editText || 'Text' });
    setIsEditing(false);
  };

  const handleTextCancel = () => {
    setEditText(node.text);
    setIsEditing(false);
  };

  // Get shape style - clean draw.io style
  const getShapeStyle = () => {
    const baseStyle = {
      background: node.color || '#ffffff',
      width: `${node.width}px`,
      height: `${node.height}px`,
      position: 'absolute',
      left: `${node.x}px`,
      top: `${node.y}px`,
      cursor: isDragging ? 'grabbing' : 'move',
      opacity: node.opacity !== undefined ? node.opacity : 1,
      borderWidth: node.borderWidth || 1,
      borderStyle: 'solid',
      borderColor: node.borderColor || '#bdbdbd'
    };

    switch (node.shape) {
      case 'ellipse':
        return { ...baseStyle, borderRadius: '50%' };
      case 'diamond':
        return { ...baseStyle, clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)' };
      case 'triangle':
        return { ...baseStyle, clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)' };
      case 'hexagon':
        return { ...baseStyle, clipPath: 'polygon(30% 0%, 70% 0%, 100% 50%, 70% 100%, 30% 100%, 0% 50%)' };
      case 'parallelogram':
        return { ...baseStyle, clipPath: 'polygon(25% 0%, 100% 0%, 75% 100%, 0% 100%)' };
      case 'document':
        return { ...baseStyle, clipPath: 'polygon(0% 0%, 100% 0%, 100% 80%, 80% 100%, 0% 100%)' };
      default:
        return { ...baseStyle, borderRadius: '4px' };
    }
  };

  return (
    <>
      <div
        ref={nodeRef}
        className={`flex items-center justify-center shadow-md border-2 transition-all select-none z-10 relative overflow-hidden ${
          isSelected 
            ? 'border-blue-500 shadow-lg ring-4 ring-blue-200 z-30' 
            : 'border-transparent'
        } ${isDragging ? 'opacity-90 z-[100] shadow-xl' : ''} hover:border-gray-400 hover:shadow-lg hover:z-20`}
        style={{
          ...getShapeStyle(),
          visibility: 'visible',
          opacity: 1,
          display: 'block'
        }}
        data-node-id={node.id}
        onMouseDown={handleMouseDown}
        onClick={handleClick}
        onDoubleClick={handleDoubleClick}
      >
        {!isEditing ? (
          <div 
            className="text-gray-800 font-medium text-sm text-center px-3 py-2 break-words pointer-events-none z-[2] relative leading-snug"
            style={{
              fontSize: `${node.fontSize || 14}px`,
              fontWeight: node.fontWeight || 'normal',
              fontStyle: node.fontStyle || 'normal',
              textDecoration: node.textDecoration || 'none',
              color: node.textColor || '#333333',
              textAlign: node.textAlign || 'center'
            }}
          >
            {node.text}
          </div>
        ) : (
          <input
            className="bg-white border-2 border-blue-500 rounded px-2.5 py-2 text-sm font-medium text-center outline-none w-[calc(100%-20px)] text-gray-800 shadow-lg ring-2 ring-blue-200 z-[3] relative transition-all focus:scale-[1.03]"
            style={{
              fontSize: `${node.fontSize || 14}px`,
              fontWeight: node.fontWeight || 'normal'
            }}
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            onBlur={handleTextSave}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleTextSave();
              if (e.key === 'Escape') handleTextCancel();
            }}
            autoFocus
          />
        )}
        <div 
          className={`connection-point top ${hoveredPoint === 'top' ? 'hovered' : ''}`}
          data-point="top"
          onMouseDown={(e) => handleConnectionPointDown(e, 'top')}
          onMouseEnter={() => setHoveredPoint('top')}
          onMouseLeave={() => setHoveredPoint(null)}
          title="Click and drag to connect"
        ></div>
        <div 
          className={`connection-point bottom ${hoveredPoint === 'bottom' ? 'hovered' : ''}`}
          data-point="bottom"
          onMouseDown={(e) => handleConnectionPointDown(e, 'bottom')}
          onMouseEnter={() => setHoveredPoint('bottom')}
          onMouseLeave={() => setHoveredPoint(null)}
          title="Click and drag to connect"
        ></div>
        <div 
          className={`connection-point left ${hoveredPoint === 'left' ? 'hovered' : ''}`}
          data-point="left"
          onMouseDown={(e) => handleConnectionPointDown(e, 'left')}
          onMouseEnter={() => setHoveredPoint('left')}
          onMouseLeave={() => setHoveredPoint(null)}
          title="Click and drag to connect"
        ></div>
        <div 
          className={`connection-point right ${hoveredPoint === 'right' ? 'hovered' : ''}`}
          data-point="right"
          onMouseDown={(e) => handleConnectionPointDown(e, 'right')}
          onMouseEnter={() => setHoveredPoint('right')}
          onMouseLeave={() => setHoveredPoint(null)}
          title="Click and drag to connect"
        ></div>
      </div>
    </>
  );
}

export default Node;

