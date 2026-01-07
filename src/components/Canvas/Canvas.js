import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useFlowchart } from '../../context/FlowchartContext';
import Node from '../Node/Node';
import Connection from '../Connection/Connection';
import './Canvas.css';

function Canvas() {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [drawingConnection, setDrawingConnection] = useState(null);
  const [drawingEnd, setDrawingEnd] = useState(null);
  const [selectionBox, setSelectionBox] = useState(null);
  
  const {
    nodes,
    connections,
    zoom,
    pan,
    setPan,
    addNode,
    setStatus,
    addConnection,
    deselectNode,
    deselectAll,
    selectNodes,
    showGrid,
    gridSize,
    updateNode
  } = useFlowchart();


  // Handle shape drop from library
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleDragEnter = (e) => {
      e.preventDefault();
      e.stopPropagation();
      container.classList.add('drag-over');
    };
    
    const handleDragOver = (e) => {
      e.preventDefault();
      e.stopPropagation();
      e.dataTransfer.dropEffect = 'copy';
      if (!container.classList.contains('drag-over')) {
        container.classList.add('drag-over');
      }
    };
    
    const handleDragLeave = (e) => {
      e.preventDefault();
      e.stopPropagation();
      // Only remove if we're actually leaving the container
      if (!container.contains(e.relatedTarget)) {
        container.classList.remove('drag-over');
      }
    };

    const handleDrop = (e) => {
      e.preventDefault();
      e.stopPropagation();
      
      // Remove visual feedback
      container.classList.remove('drag-over');
      
      // Try to get shape data from multiple sources
      let shapeData = e.dataTransfer.getData('shape') || 
                     e.dataTransfer.getData('application/json') ||
                     e.dataTransfer.getData('text/plain');
      
      
      if (shapeData) {
        try {
          const shape = JSON.parse(shapeData);
          const rect = container.getBoundingClientRect();
          
          // Calculate position relative to canvas, accounting for pan and zoom
          const clientX = e.clientX || (e.touches && e.touches[0]?.clientX) || rect.width / 2;
          const clientY = e.clientY || (e.touches && e.touches[0]?.clientY) || rect.height / 2;
          
          const x = (clientX - rect.left - pan.x) / zoom;
          const y = (clientY - rect.top - pan.y) / zoom;
          
          const newNode = {
            id: `node-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            type: shape.type,
            shape: shape.shape,
            x: x - 60, // Center the node (half of width)
            y: y - 35, // Center the node (half of height)
            width: 120,
            height: 70,
            text: shape.name,
            color: shape.color
          };
          
          addNode(newNode);
          setStatus(`Added ${shape.name} to canvas at (${Math.round(newNode.x)}, ${Math.round(newNode.y)})`);
        } catch (error) {
          setStatus('Error adding shape: ' + error.message);
        }
      } else {
        setStatus('No shape data found');
      }
    };

    container.addEventListener('dragenter', handleDragEnter);
    container.addEventListener('dragover', handleDragOver);
    container.addEventListener('dragleave', handleDragLeave);
    container.addEventListener('drop', handleDrop);
    
    // Also add to SVG element to catch drops
    const svg = canvasRef.current;
    if (svg) {
      svg.addEventListener('dragenter', handleDragEnter);
      svg.addEventListener('dragover', handleDragOver);
      svg.addEventListener('dragleave', handleDragLeave);
      svg.addEventListener('drop', handleDrop);
    }

    return () => {
      container.removeEventListener('dragenter', handleDragEnter);
      container.removeEventListener('dragover', handleDragOver);
      container.removeEventListener('dragleave', handleDragLeave);
      container.removeEventListener('drop', handleDrop);
      if (svg) {
        svg.removeEventListener('dragenter', handleDragEnter);
        svg.removeEventListener('dragover', handleDragOver);
        svg.removeEventListener('dragleave', handleDragLeave);
        svg.removeEventListener('drop', handleDrop);
      }
      container.classList.remove('drag-over');
    };
  }, [pan, zoom, addNode, setStatus]);

  // Handle connection point drag start
  const handleConnectionStart = (nodeId, point, position) => {
    setDrawingConnection({
      from: nodeId,
      fromPoint: point,
      startX: position.x,
      startY: position.y
    });
    setDrawingEnd(position);
    setStatus('Drag to another node\'s connection point to connect');
  };

  // Handle mouse move while drawing connection
  const handleMouseMove = useCallback((e) => {
    if (drawingConnection) {
      const container = containerRef.current;
      if (container) {
        const rect = container.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        setDrawingEnd({ x, y });
      }
    } else if (selectionBox) {
      const container = containerRef.current;
      if (container) {
        const rect = container.getBoundingClientRect();
        setSelectionBox(prev => ({
          ...prev,
          endX: e.clientX - rect.left,
          endY: e.clientY - rect.top
        }));
      }
    } else if (isPanning) {
      const newPan = {
        x: e.clientX - panStart.x,
        y: e.clientY - panStart.y
      };
      setPan(newPan);
    }
  }, [drawingConnection, selectionBox, isPanning, panStart, setPan]);

  // Handle connection end
  const handleConnectionEnd = useCallback((targetNodeId, targetPoint) => {
    if (drawingConnection && targetNodeId && targetNodeId !== drawingConnection.from) {
      const newConnection = {
        id: `conn-${Date.now()}`,
        from: drawingConnection.from,
        to: targetNodeId,
        fromPoint: drawingConnection.fromPoint,
        toPoint: targetPoint
      };
      addConnection(newConnection);
      setStatus('Connection created');
    } else if (drawingConnection) {
      setStatus('Connection cancelled');
    }
    setDrawingConnection(null);
    setDrawingEnd(null);
  }, [drawingConnection, addConnection, setStatus]);

  // Handle panning and selection box
  const handleMouseDown = useCallback((e) => {
    // Don't interfere if clicking on a node or connection point
    if (e.target.closest('.flowchart-node') || e.target.closest('.connection-point')) {
      return;
    }
    
    // Only handle canvas background clicks
    if (e.target === containerRef.current || 
        e.target === canvasRef.current || 
        (canvasRef.current && e.target === canvasRef.current.parentElement) ||
        e.target.classList.contains('canvas-svg')) {
      if (!drawingConnection) {
        if (e.shiftKey) {
          // Start selection box
          const rect = containerRef.current?.getBoundingClientRect();
          if (rect) {
            setSelectionBox({
              startX: e.clientX - rect.left,
              startY: e.clientY - rect.top,
              endX: e.clientX - rect.left,
              endY: e.clientY - rect.top
            });
          }
        } else {
          setIsPanning(true);
          setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
          deselectAll();
        }
      }
    }
  }, [drawingConnection, pan, deselectAll]);

  const handleMouseUp = useCallback((e) => {
    if (drawingConnection) {
      // Check if dropped on a connection point
      const connectionPoint = e.target.closest('.connection-point');
      if (connectionPoint) {
        const nodeElement = connectionPoint.closest('.flowchart-node');
        if (nodeElement) {
          const nodeId = nodeElement.getAttribute('data-node-id');
          const point = connectionPoint.getAttribute('data-point');
          if (nodeId && point) {
            handleConnectionEnd(nodeId, point);
          } else {
            handleConnectionEnd(null, null);
          }
        } else {
          handleConnectionEnd(null, null);
        }
      } else {
        // Cancel connection if not dropped on a connection point
        handleConnectionEnd(null, null);
      }
    } else if (selectionBox) {
      // Complete selection box
      const rect = containerRef.current.getBoundingClientRect();
      const boxLeft = Math.min(selectionBox.startX, selectionBox.endX);
      const boxTop = Math.min(selectionBox.startY, selectionBox.endY);
      const boxRight = Math.max(selectionBox.startX, selectionBox.endX);
      const boxBottom = Math.max(selectionBox.startY, selectionBox.endY);
      
      const selectedNodeIds = nodes.filter(node => {
        const nodeWidth = node.width || 120;
        const nodeHeight = node.height || 70;
        const nodeX = (node.x * zoom) + pan.x;
        const nodeY = (node.y * zoom) + pan.y;
        const nodeRight = nodeX + (nodeWidth * zoom);
        const nodeBottom = nodeY + (nodeHeight * zoom);
        
        return nodeX < boxRight && nodeRight > boxLeft &&
               nodeY < boxBottom && nodeBottom > boxTop;
      }).map(node => node.id);
      
      if (selectedNodeIds.length > 0) {
        selectNodes(selectedNodeIds);
        setStatus(`Selected ${selectedNodeIds.length} nodes`);
      }
      setSelectionBox(null);
    }
    setIsPanning(false);
  }, [drawingConnection, selectionBox, nodes, zoom, pan, selectNodes, setStatus, handleConnectionEnd]);

  useEffect(() => {
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);

  // Calculate drawing line path
  const getDrawingPath = () => {
    if (!drawingConnection || !drawingEnd) return null;
    
    const fromNode = nodes.find(n => n.id === drawingConnection.from);
    if (!fromNode) return null;

    const nodeWidth = fromNode.width || 120;
    const nodeHeight = fromNode.height || 70;
    const startX = (fromNode.x + nodeWidth / 2) * zoom + pan.x;
    const startY = (fromNode.y + nodeHeight / 2) * zoom + pan.y;
    
    const dx = drawingEnd.x - startX;
    const dy = drawingEnd.y - startY;
    const cp1x = startX + dx * 0.5;
    const cp1y = startY;
    const cp2x = drawingEnd.x - dx * 0.5;
    const cp2y = drawingEnd.y;
    
    return `M ${startX} ${startY} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${drawingEnd.x} ${drawingEnd.y}`;
  };

  // Handle node click (for selection only now)
  const handleNodeClick = (nodeId) => {
    // Just for selection, connections are handled via connection points
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full overflow-hidden bg-white cursor-grab transition-colors ${
        isPanning ? 'cursor-grabbing' : '' 
      } ${drawingConnection ? 'cursor-crosshair' : ''} ${showGrid ? 'show-grid' : ''} ${
        containerRef.current?.classList.contains('drag-over') ? 'bg-blue-50 border-2 border-dashed border-blue-400' : ''
      }`}
      style={{ '--grid-size': `${gridSize || 20}px` }}
      onMouseDown={handleMouseDown}
    >
      <svg ref={canvasRef} className="absolute top-0 left-0 w-full h-full pointer-events-none z-[1]">
        <defs>
          <marker
            id="arrowhead"
            markerWidth="10"
            markerHeight="10"
            refX="9"
            refY="3"
            orient="auto"
          >
            <polygon points="0 0, 10 3, 0 6" fill="#333" />
          </marker>
        </defs>
        {connections.map(conn => (
          <Connection key={conn.id} connection={conn} nodes={nodes} />
        ))}
        {drawingConnection && drawingEnd && (
          <path
            d={getDrawingPath()}
            className="drawing-connection"
            stroke="#1976d2"
            strokeWidth="2"
            strokeDasharray="5,5"
            fill="none"
          />
        )}
        {selectionBox && (
          <rect
            x={Math.min(selectionBox.startX, selectionBox.endX)}
            y={Math.min(selectionBox.startY, selectionBox.endY)}
            width={Math.abs(selectionBox.endX - selectionBox.startX)}
            height={Math.abs(selectionBox.endY - selectionBox.startY)}
            className="selection-box"
            fill="rgba(25, 118, 210, 0.1)"
            stroke="#1976d2"
            strokeWidth="2"
            strokeDasharray="5,5"
          />
        )}
      </svg>
      <div
        className="absolute top-0 left-0 w-full h-full pointer-events-none z-[2] overflow-visible"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          transformOrigin: '0 0',
          pointerEvents: 'auto'
        }}
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
          e.dataTransfer.dropEffect = 'copy';
        }}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          // This will be handled by the container drop handler
        }}
      >
        {nodes && nodes.length > 0 ? (
          nodes.map(node => (
            <Node
              key={node.id}
              node={node}
              onNodeClick={handleNodeClick}
              onConnectionStart={handleConnectionStart}
              onConnectionEnd={handleConnectionEnd}
              zoom={zoom}
              pan={pan}
            />
          ))
        ) : (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-gray-400 text-sm">
            No nodes yet. Click a shape to add one.
          </div>
        )}
      </div>
    </div>
  );
}

export default Canvas;

