import React, { useState } from 'react';
import { useFlowchart } from '../../context/FlowchartContext';
import './ShapeLibrary.css';

const SHAPE_CATEGORIES = {
  'Flowchart': [
    { type: 'start', name: 'Start', shape: 'ellipse', color: '#27ae60' },
    { type: 'process', name: 'Process', shape: 'rect', color: '#3498db' },
    { type: 'decision', name: 'Decision', shape: 'diamond', color: '#e74c3c' },
    { type: 'end', name: 'End', shape: 'ellipse', color: '#9b59b6' },
    { type: 'document', name: 'Document', shape: 'document', color: '#3498db' },
    { type: 'data', name: 'Data', shape: 'parallelogram', color: '#3498db' },
    { type: 'predefined', name: 'Predefined', shape: 'rect', color: '#f39c12' },
    { type: 'internal', name: 'Internal', shape: 'rect', color: '#16a085' },
  ],
  'Basic Shapes': [
    { type: 'rect', name: 'Rectangle', shape: 'rect', color: '#3498db' },
    { type: 'ellipse', name: 'Ellipse', shape: 'ellipse', color: '#3498db' },
    { type: 'diamond', name: 'Diamond', shape: 'diamond', color: '#e74c3c' },
    { type: 'triangle', name: 'Triangle', shape: 'triangle', color: '#f39c12' },
    { type: 'hexagon', name: 'Hexagon', shape: 'hexagon', color: '#3498db' },
    { type: 'pentagon', name: 'Pentagon', shape: 'pentagon', color: '#9b59b6' },
    { type: 'octagon', name: 'Octagon', shape: 'octagon', color: '#e67e22' },
    { type: 'star', name: 'Star', shape: 'star', color: '#f1c40f' },
  ],
  'Arrows': [
    { type: 'arrow-right', name: 'Arrow Right', shape: 'arrow', color: '#333' },
    { type: 'arrow-left', name: 'Arrow Left', shape: 'arrow', color: '#333' },
    { type: 'arrow-up', name: 'Arrow Up', shape: 'arrow', color: '#333' },
    { type: 'arrow-down', name: 'Arrow Down', shape: 'arrow', color: '#333' },
  ],
  'Database': [
    { type: 'cylinder', name: 'Cylinder', shape: 'cylinder', color: '#3498db' },
    { type: 'database', name: 'Database', shape: 'database', color: '#16a085' },
  ],
  'Network': [
    { type: 'server', name: 'Server', shape: 'rect', color: '#34495e' },
    { type: 'router', name: 'Router', shape: 'hexagon', color: '#7f8c8d' },
    { type: 'cloud', name: 'Cloud', shape: 'cloud', color: '#95a5a6' },
  ]
};

function ShapeLibrary() {
  const [activeCategory, setActiveCategory] = useState('Flowchart');
  const { addNode, setStatus, zoom, pan } = useFlowchart();

  const handleShapeDrag = (e, shape) => {
    e.stopPropagation();
    try {
      const shapeJson = JSON.stringify(shape);
      e.dataTransfer.effectAllowed = 'copy';
      e.dataTransfer.setData('application/json', shapeJson);
      e.dataTransfer.setData('text/plain', shapeJson); // Fallback
      e.dataTransfer.setData('shape', shapeJson); // Primary
      
      // Set drag image for better UX
      const dragImage = e.target.cloneNode(true);
      dragImage.style.opacity = '0.8';
      dragImage.style.position = 'absolute';
      dragImage.style.top = '-1000px';
      dragImage.style.pointerEvents = 'none';
      document.body.appendChild(dragImage);
      e.dataTransfer.setDragImage(dragImage, 30, 20);
      setTimeout(() => {
        if (document.body.contains(dragImage)) {
          document.body.removeChild(dragImage);
        }
      }, 0);
    } catch (error) {
      // Silently handle drag error
    }
  };

  const handleShapeClick = (e, shape) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Calculate position relative to current viewport
    const canvasContainer = document.querySelector('.canvas-container');
    
    let x, y;
    
    if (canvasContainer) {
      const rect = canvasContainer.getBoundingClientRect();
      const containerWidth = rect.width;
      const containerHeight = rect.height;
      
      // Calculate center of visible viewport in canvas coordinates
      const viewportCenterScreenX = containerWidth / 2;
      const viewportCenterScreenY = containerHeight / 2;
      
      // Convert to canvas coordinates
      x = (viewportCenterScreenX - pan.x) / zoom;
      y = (viewportCenterScreenY - pan.y) / zoom;
      
      // Add random offset to avoid stacking
      const offsetX = (Math.random() - 0.5) * 200;
      const offsetY = (Math.random() - 0.5) * 200;
      
      x = x + offsetX;
      y = y + offsetY;
    } else {
      // Fallback: use simple coordinates
      x = 300;
      y = 300;
    }
    
    // Ensure positive coordinates
    x = Math.max(50, x);
    y = Math.max(50, y);
    
    const newNode = {
      id: `node-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type: shape.type,
      shape: shape.shape,
      x: x,
      y: y,
      width: 120,
      height: 70,
      text: shape.name,
      color: shape.color || '#ffffff'
    };
    
    try {
      addNode(newNode);
      setStatus(`Added ${shape.name} to canvas`);
    } catch (error) {
      setStatus(`Error: ${error.message}`);
    }
  };

  const renderShapePreview = (shape) => {
    const style = {
      backgroundColor: shape.color,
      width: '60px',
      height: '40px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'white',
      fontSize: '9px',
      fontWeight: 'bold',
      cursor: 'grab',
      userSelect: 'none',
      borderRadius: shape.shape === 'ellipse' ? '50%' : 
                   shape.shape === 'diamond' ? '0' : 
                   shape.shape === 'triangle' ? '0' :
                   shape.shape === 'hexagon' ? '0' : 
                   shape.shape === 'pentagon' ? '0' :
                   shape.shape === 'octagon' ? '0' :
                   shape.shape === 'star' ? '0' :
                   shape.shape === 'cylinder' ? '0' :
                   shape.shape === 'database' ? '0' :
                   shape.shape === 'cloud' ? '0' :
                   shape.shape === 'parallelogram' ? '0' :
                   shape.shape === 'document' ? '0' : '4px',
      clipPath: shape.shape === 'diamond' ? 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)' :
                shape.shape === 'triangle' ? 'polygon(50% 0%, 0% 100%, 100% 100%)' :
                shape.shape === 'hexagon' ? 'polygon(30% 0%, 70% 0%, 100% 50%, 70% 100%, 30% 100%, 0% 50%)' :
                shape.shape === 'pentagon' ? 'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)' :
                shape.shape === 'octagon' ? 'polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%)' :
                shape.shape === 'star' ? 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)' :
                shape.shape === 'parallelogram' ? 'polygon(25% 0%, 100% 0%, 75% 100%, 0% 100%)' :
                shape.shape === 'document' ? 'polygon(0% 0%, 100% 0%, 100% 80%, 80% 100%, 0% 100%)' :
                'none'
    };

    return (
      <div
        className="shape-preview"
        draggable={true}
        onDragStart={(e) => {
          e.stopPropagation();
          handleShapeDrag(e, shape);
        }}
        onDragEnd={(e) => {
          e.stopPropagation();
        }}
        onClick={(e) => {
          // Allow click to bubble to parent shape-item
          // Don't stop propagation here
        }}
        onMouseDown={(e) => {
          // Prevent drag from interfering with click
          if (e.button === 0) { // Left click only
            // Let it bubble
          }
        }}
        style={style}
      >
        {shape.name}
      </div>
    );
  };

  return (
    <div className="w-64 bg-white border-r border-gray-300 flex flex-col overflow-hidden shadow-sm">
      <div className="px-4 py-3 bg-gray-50 border-b border-gray-300">
        <h3 className="text-sm font-semibold text-gray-800 m-0">Shapes</h3>
      </div>
      <div className="flex flex-col p-2 gap-1 border-b border-gray-300 bg-gray-50">
        {Object.keys(SHAPE_CATEGORIES).map(category => (
          <button
            key={category}
            className={`px-3 py-2 bg-transparent border-none rounded text-left cursor-pointer text-sm transition-all ${
              activeCategory === category 
                ? 'bg-blue-50 text-blue-600 font-semibold' 
                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800 font-medium'
            }`}
            onClick={() => setActiveCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>
      <div className="flex-1 overflow-y-auto p-2 grid grid-cols-2 gap-2 scrollbar-thin">
        {SHAPE_CATEGORIES[activeCategory].map((shape, index) => (
          <div 
            key={index} 
            className="flex flex-col items-center p-2 border border-gray-300 rounded cursor-pointer transition-all bg-white hover:bg-gray-50 hover:border-blue-400 hover:shadow-sm select-none"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleShapeClick(e, shape);
            }}
            onMouseDown={(e) => {
              if (e.button === 0) {
                e.preventDefault();
              }
            }}
            title={`Click to add ${shape.name} to canvas`}
          >
            {renderShapePreview(shape)}
            <span className="text-xs text-gray-600 text-center mt-1">{shape.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ShapeLibrary;
