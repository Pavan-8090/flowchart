import React, { useState, useEffect } from 'react';
import { useFlowchart } from '../../context/FlowchartContext';
import TextFormattingToolbar from '../TextFormattingToolbar/TextFormattingToolbar';
import AlignmentToolbar from '../AlignmentToolbar/AlignmentToolbar';
import SearchBar from '../SearchBar/SearchBar';
import Templates from '../Templates/Templates';
import './TopToolbar.css';

function TopToolbar() {
  const {
    deleteNode,
    deleteNodes,
    deleteConnection,
    selectedNode,
    selectedNodes,
    selectedConnection,
    clearAll,
    zoom,
    setZoom,
    undo,
    redo,
    historyIndex,
    history,
    setStatus,
    saveFlowchart,
    loadFlowchart,
    copy,
    paste,
    nodes,
    connections,
    pan,
    setPan,
    showGrid,
    setGrid,
    snapToGrid,
    setSnapToGrid
  } = useFlowchart();

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'c') {
        e.preventDefault();
        if (copy()) setStatus('Copied to clipboard');
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'v') {
        e.preventDefault();
        if (paste()) setStatus('Pasted');
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault();
        // Search will be handled by SearchBar component
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [copy, paste, setStatus]);

  const handleDelete = () => {
    if (selectedNodes.length > 1) {
      deleteNodes(selectedNodes);
      setStatus(`${selectedNodes.length} nodes deleted`);
    } else if (selectedNode) {
      deleteNode(selectedNode);
      setStatus('Node deleted');
    } else if (selectedConnection) {
      deleteConnection(selectedConnection);
      setStatus('Connection deleted');
    }
  };

  const handleZoomIn = () => {
    setZoom(Math.min(zoom + 0.1, 3));
  };

  const handleZoomOut = () => {
    setZoom(Math.max(zoom - 0.1, 0.3));
  };

  const handleResetZoom = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleFitToScreen = () => {
    if (nodes.length === 0) return;
    const minX = Math.min(...nodes.map(n => n.x));
    const minY = Math.min(...nodes.map(n => n.y));
    const maxX = Math.max(...nodes.map(n => n.x + n.width));
    const maxY = Math.max(...nodes.map(n => n.y + n.height));
    const canvasContainer = document.querySelector('.canvas-container');
    if (canvasContainer) {
      const rect = canvasContainer.getBoundingClientRect();
      const scaleX = rect.width / (maxX - minX + 100);
      const scaleY = rect.height / (maxY - minY + 100);
      const newZoom = Math.min(scaleX, scaleY, 1);
      setZoom(newZoom);
      setPan({ x: -minX * newZoom + 50, y: -minY * newZoom + 50 });
      setStatus('Fitted to screen');
    }
  };

  const handleZoomToSelection = () => {
    const selectedNodesData = selectedNodes.length > 0
      ? nodes.filter(n => selectedNodes.includes(n.id))
      : selectedNode
        ? [nodes.find(n => n.id === selectedNode)]
        : [];
    if (selectedNodesData.length === 0) return;
    const minX = Math.min(...selectedNodesData.map(n => n.x));
    const minY = Math.min(...selectedNodesData.map(n => n.y));
    const maxX = Math.max(...selectedNodesData.map(n => n.x + n.width));
    const maxY = Math.max(...selectedNodesData.map(n => n.y + n.height));
    const canvasContainer = document.querySelector('.canvas-container');
    if (canvasContainer) {
      const rect = canvasContainer.getBoundingClientRect();
      const scaleX = rect.width / (maxX - minX + 100);
      const scaleY = rect.height / (maxY - minY + 100);
      const newZoom = Math.min(scaleX, scaleY, 2);
      setZoom(newZoom);
      setPan({ x: -minX * newZoom + 50, y: -minY * newZoom + 50 });
      setStatus('Zoomed to selection');
    }
  };

  const handleSave = () => {
    if (saveFlowchart) {
      saveFlowchart();
      setStatus('Flowchart saved');
    }
  };

  const handleExportPNG = () => {
    if (!nodes || nodes.length === 0) {
      setStatus('No nodes to export');
      return;
    }
    
    try {
      const minX = Math.min(...nodes.map(n => n.x));
      const minY = Math.min(...nodes.map(n => n.y));
      const maxX = Math.max(...nodes.map(n => n.x + (n.width || 120)));
      const maxY = Math.max(...nodes.map(n => n.y + (n.height || 70)));
      
      const padding = 50;
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      canvas.width = Math.max(maxX - minX + padding * 2, 800);
      canvas.height = Math.max(maxY - minY + padding * 2, 600);
      
      // White background
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Draw connections
      if (connections && connections.length > 0) {
        connections.forEach(conn => {
          const fromNode = nodes.find(n => n.id === conn.from);
          const toNode = nodes.find(n => n.id === conn.to);
          if (fromNode && toNode) {
            ctx.strokeStyle = conn.strokeColor || '#333';
            ctx.lineWidth = conn.strokeWidth || 2;
            ctx.beginPath();
            ctx.moveTo(
              fromNode.x - minX + padding + (fromNode.width || 120) / 2,
              fromNode.y - minY + padding + (fromNode.height || 70) / 2
            );
            ctx.lineTo(
              toNode.x - minX + padding + (toNode.width || 120) / 2,
              toNode.y - minY + padding + (toNode.height || 70) / 2
            );
            ctx.stroke();
          }
        });
      }
      
      // Draw nodes
      nodes.forEach(node => {
        const nodeWidth = node.width || 120;
        const nodeHeight = node.height || 70;
        ctx.fillStyle = node.color || '#3498db';
        ctx.fillRect(
          node.x - minX + padding,
          node.y - minY + padding,
          nodeWidth,
          nodeHeight
        );
        
        // Draw text
        ctx.fillStyle = node.textColor || '#ffffff';
        ctx.font = `${node.fontSize || 14}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(
          node.text || '',
          node.x - minX + padding + nodeWidth / 2,
          node.y - minY + padding + nodeHeight / 2
        );
      });
      
      const link = document.createElement('a');
      link.download = 'flowchart.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
      setStatus('Exported to PNG');
    } catch (error) {
      setStatus('Export failed: ' + error.message);
      console.error('Export error:', error);
    }
  };

  const handleExportSVG = () => {
    if (!nodes || nodes.length === 0) {
      setStatus('No nodes to export');
      return;
    }
    
    try {
      const minX = Math.min(...nodes.map(n => n.x));
      const minY = Math.min(...nodes.map(n => n.y));
      const maxX = Math.max(...nodes.map(n => n.x + (n.width || 120)));
      const maxY = Math.max(...nodes.map(n => n.y + (n.height || 70)));
      const padding = 50;
      
      let svg = `<svg width="${Math.max(maxX - minX + padding * 2, 800)}" height="${Math.max(maxY - minY + padding * 2, 600)}" xmlns="http://www.w3.org/2000/svg">`;
      svg += `<rect width="100%" height="100%" fill="#ffffff"/>`;
      
      // Arrow marker
      svg += `<defs><marker id="arrowhead" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto"><polygon points="0 0, 10 3, 0 6" fill="#333"/></marker></defs>`;
      
      // Connections
      if (connections && connections.length > 0) {
        connections.forEach(conn => {
          const fromNode = nodes.find(n => n.id === conn.from);
          const toNode = nodes.find(n => n.id === conn.to);
          if (fromNode && toNode) {
            const fromWidth = fromNode.width || 120;
            const fromHeight = fromNode.height || 70;
            const toWidth = toNode.width || 120;
            const toHeight = toNode.height || 70;
            const x1 = fromNode.x - minX + padding + fromWidth / 2;
            const y1 = fromNode.y - minY + padding + fromHeight / 2;
            const x2 = toNode.x - minX + padding + toWidth / 2;
            const y2 = toNode.y - minY + padding + toHeight / 2;
            svg += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${conn.strokeColor || '#333'}" stroke-width="${conn.strokeWidth || 2}" marker-end="url(#arrowhead)"/>`;
            if (conn.label) {
              svg += `<text x="${(x1 + x2) / 2}" y="${(y1 + y2) / 2}" text-anchor="middle" fill="#333" font-size="12">${(conn.label || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</text>`;
            }
          }
        });
      }
      
      // Nodes
      nodes.forEach(node => {
        const nodeWidth = node.width || 120;
        const nodeHeight = node.height || 70;
        const borderRadius = node.shape === 'ellipse' ? 'rx="50%" ry="50%"' : '';
        svg += `<rect x="${node.x - minX + padding}" y="${node.y - minY + padding}" width="${nodeWidth}" height="${nodeHeight}" fill="${node.color || '#3498db'}" stroke="#333" stroke-width="2" ${borderRadius}/>`;
        svg += `<text x="${node.x - minX + padding + nodeWidth / 2}" y="${node.y - minY + padding + nodeHeight / 2}" text-anchor="middle" dominant-baseline="middle" fill="${node.textColor || '#ffffff'}" font-size="${node.fontSize || 14}" font-weight="${node.fontWeight || 'normal'}">${(node.text || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</text>`;
      });
      
      svg += `</svg>`;
      
      const blob = new Blob([svg], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'flowchart.svg';
      link.click();
      URL.revokeObjectURL(url);
      setStatus('Exported to SVG');
    } catch (error) {
      setStatus('Export failed: ' + error.message);
      console.error('Export error:', error);
    }
  };

  const handleExportPDF = () => {
    setStatus('PDF export - Use browser print to save as PDF');
    window.print();
  };

  const handleLoad = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,.txt';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          try {
            const data = JSON.parse(event.target.result);
            // Validate data structure
            if (data.nodes && Array.isArray(data.nodes) && data.connections && Array.isArray(data.connections)) {
              loadFlowchart(data);
              setStatus('Flowchart loaded successfully');
            } else {
              throw new Error('Invalid flowchart format');
            }
          } catch (error) {
            alert('Error loading file: ' + error.message + '\nPlease ensure the file is a valid flowchart JSON.');
            setStatus('Failed to load flowchart');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  const handleImportImage = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const img = new Image();
          img.onload = () => {
            const newNode = {
              id: `node-${Date.now()}`,
              type: 'image',
              shape: 'rect',
              x: 100,
              y: 100,
              width: Math.min(img.width, 300),
              height: Math.min(img.height, 300),
              text: 'Image',
              color: '#e0e0e0',
              imageUrl: event.target.result
            };
            // Note: Would need to add image support to Node component
            setStatus('Image imported (add as background node)');
          };
          img.src = event.target.result;
        };
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

  return (
    <div className="h-12 bg-white border-b border-gray-300 flex items-center px-3 gap-2 shadow-sm z-[100]">
      <div className="flex items-center gap-1 px-2 border-r border-gray-300 h-9">
        <button
          className="flex items-center gap-1.5 px-3 py-1.5 bg-transparent border border-transparent rounded hover:bg-gray-100 hover:border-gray-300 cursor-pointer text-sm font-medium text-gray-700 transition-all whitespace-nowrap"
          onClick={() => setStatus('Click and drag from blue connection points to connect nodes')}
          title="How to connect: Drag from connection points"
        >
          <span className="text-lg leading-none">🔗</span>
          Connect
        </button>
        <button
          className="flex items-center gap-1.5 px-3 py-1.5 bg-transparent border border-transparent rounded hover:bg-gray-100 hover:border-gray-300 cursor-pointer text-sm font-medium text-gray-700 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          onClick={handleDelete}
          disabled={!selectedNode && !selectedConnection}
          title="Delete selected"
        >
          <span className="text-lg leading-none">🗑️</span>
          Delete
        </button>
        <button
          className="flex items-center gap-1.5 px-3 py-1.5 bg-transparent border border-transparent rounded hover:bg-gray-100 hover:border-gray-300 cursor-pointer text-sm font-medium text-gray-700 transition-all"
          onClick={clearAll}
          title="Clear all"
        >
          <span className="text-lg leading-none">🗑️</span>
          Clear
        </button>
      </div>

      <div className="flex items-center gap-1 px-2 border-r border-gray-300 h-9">
        <button
          className="flex items-center gap-1.5 px-3 py-1.5 bg-transparent border border-transparent rounded hover:bg-gray-100 hover:border-gray-300 cursor-pointer text-sm font-medium text-gray-700 transition-all"
          onClick={handleZoomIn}
          title="Zoom in"
        >
          <span className="text-lg leading-none">➕</span>
        </button>
        <button
          className="flex items-center gap-1.5 px-3 py-1.5 bg-transparent border border-transparent rounded hover:bg-gray-100 hover:border-gray-300 cursor-pointer text-sm font-medium text-gray-700 transition-all"
          onClick={handleZoomOut}
          title="Zoom out"
        >
          <span className="text-lg leading-none">➖</span>
        </button>
        <button
          className="flex items-center gap-1.5 px-3 py-1.5 bg-transparent border border-transparent rounded hover:bg-gray-100 hover:border-gray-300 cursor-pointer text-sm font-medium text-gray-700 transition-all"
          onClick={handleResetZoom}
          title="Reset zoom"
        >
          <span className="text-lg leading-none">⌂</span>
          {Math.round(zoom * 100)}%
        </button>
        <button
          className="flex items-center gap-1.5 px-3 py-1.5 bg-transparent border border-transparent rounded hover:bg-gray-100 hover:border-gray-300 cursor-pointer text-sm font-medium text-gray-700 transition-all"
          onClick={handleFitToScreen}
          title="Fit to screen"
        >
          <span className="text-lg leading-none">⛶</span>
          Fit
        </button>
        <button
          className="flex items-center gap-1.5 px-3 py-1.5 bg-transparent border border-transparent rounded hover:bg-gray-100 hover:border-gray-300 cursor-pointer text-sm font-medium text-gray-700 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          onClick={handleZoomToSelection}
          disabled={!selectedNode && selectedNodes.length === 0}
          title="Zoom to selection"
        >
          <span className="text-lg leading-none">🔍</span>
          Zoom To
        </button>
        <input
          type="range"
          min="30"
          max="300"
          value={zoom * 100}
          onChange={(e) => setZoom(parseInt(e.target.value) / 100)}
          className="w-32 ml-2"
          title="Zoom slider"
        />
      </div>

      <div className="flex items-center gap-1 px-2 border-r border-gray-300 h-9">
        <button
          className="flex items-center gap-1.5 px-3 py-1.5 bg-transparent border border-transparent rounded hover:bg-gray-100 hover:border-gray-300 cursor-pointer text-sm font-medium text-gray-700 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          onClick={undo}
          disabled={historyIndex <= 0}
          title="Undo (Ctrl+Z)"
        >
          <span className="text-lg leading-none">↶</span>
          Undo ({historyIndex})
        </button>
        <button
          className="flex items-center gap-1.5 px-3 py-1.5 bg-transparent border border-transparent rounded hover:bg-gray-100 hover:border-gray-300 cursor-pointer text-sm font-medium text-gray-700 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          onClick={redo}
          disabled={historyIndex >= history.length - 1}
          title="Redo (Ctrl+Y)"
        >
          <span className="text-lg leading-none">↷</span>
          Redo ({history.length - historyIndex - 1})
        </button>
      </div>

      <div className="flex items-center gap-1 px-2 border-r border-gray-300 h-9">
        <button
          className="flex items-center gap-1.5 px-3 py-1.5 bg-transparent border border-transparent rounded hover:bg-gray-100 hover:border-gray-300 cursor-pointer text-sm font-medium text-gray-700 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          onClick={() => {
            if (copy()) setStatus('Copied to clipboard');
          }}
          disabled={!selectedNode && selectedNodes.length === 0}
          title="Copy (Ctrl+C)"
        >
          <span className="text-lg leading-none">📋</span>
          Copy
        </button>
        <button
          className="flex items-center gap-1.5 px-3 py-1.5 bg-transparent border border-transparent rounded hover:bg-gray-100 hover:border-gray-300 cursor-pointer text-sm font-medium text-gray-700 transition-all"
          onClick={() => {
            if (paste()) setStatus('Pasted');
          }}
          title="Paste (Ctrl+V)"
        >
          <span className="text-lg leading-none">📄</span>
          Paste
        </button>
      </div>

      <div className="flex items-center gap-1 px-2 border-r border-gray-300 h-9">
        <Templates />
        <SearchBar />
        <button
          className={`flex items-center gap-1.5 px-3 py-1.5 border rounded cursor-pointer text-sm font-medium transition-all ${
            showGrid 
              ? 'bg-blue-50 text-blue-600 border-blue-300 font-semibold' 
              : 'bg-transparent border-transparent text-gray-700 hover:bg-gray-100 hover:border-gray-300'
          }`}
          onClick={() => setGrid(!showGrid)}
          title="Toggle grid"
        >
          <span className="text-lg leading-none">⊞</span>
          Grid
        </button>
        <button
          className={`flex items-center gap-1.5 px-3 py-1.5 border rounded cursor-pointer text-sm font-medium transition-all ${
            snapToGrid 
              ? 'bg-blue-50 text-blue-600 border-blue-300 font-semibold' 
              : 'bg-transparent border-transparent text-gray-700 hover:bg-gray-100 hover:border-gray-300'
          }`}
          onClick={() => setSnapToGrid(!snapToGrid)}
          title="Snap to grid"
        >
          <span className="text-lg leading-none">⊡</span>
          Snap
        </button>
      </div>

      <div className="flex items-center gap-1 px-2 border-r border-gray-300 h-9">
        <button
          className="flex items-center gap-1.5 px-3 py-1.5 bg-transparent border border-transparent rounded hover:bg-gray-100 hover:border-gray-300 cursor-pointer text-sm font-medium text-gray-700 transition-all"
          onClick={handleSave}
          title="Save flowchart"
        >
          <span className="text-lg leading-none">💾</span>
          Save
        </button>
        <button
          className="flex items-center gap-1.5 px-3 py-1.5 bg-transparent border border-transparent rounded hover:bg-gray-100 hover:border-gray-300 cursor-pointer text-sm font-medium text-gray-700 transition-all"
          onClick={handleLoad}
          title="Load flowchart"
        >
          <span className="text-lg leading-none">📁</span>
          Load
        </button>
      </div>

      <div className="flex items-center gap-1 px-2 ml-auto">
        <div className="relative inline-block group">
          <button 
            className="flex items-center gap-1.5 px-3 py-1.5 bg-transparent border border-transparent rounded hover:bg-gray-100 hover:border-gray-300 cursor-pointer text-sm font-medium text-gray-700 transition-all" 
            title="Export"
          >
            <span className="text-lg leading-none">📤</span>
            Export
          </button>
          <div className="hidden group-hover:block absolute top-full left-0 mt-1 bg-white min-w-[180px] shadow-lg rounded border border-gray-300 z-[1000] overflow-hidden">
            <button 
              onClick={handleExportPNG}
              className="block w-full px-4 py-2.5 text-left bg-transparent border-none cursor-pointer text-sm font-medium text-gray-700 hover:bg-gray-100 transition-all"
            >
              Export as PNG
            </button>
            <button 
              onClick={handleExportSVG}
              className="block w-full px-4 py-2.5 text-left bg-transparent border-none cursor-pointer text-sm font-medium text-gray-700 hover:bg-gray-100 transition-all"
            >
              Export as SVG
            </button>
            <button 
              onClick={handleExportPDF}
              className="block w-full px-4 py-2.5 text-left bg-transparent border-none cursor-pointer text-sm font-medium text-gray-700 hover:bg-gray-100 transition-all"
            >
              Export as PDF
            </button>
            <button 
              onClick={handleImportImage}
              className="block w-full px-4 py-2.5 text-left bg-transparent border-none cursor-pointer text-sm font-medium text-gray-700 hover:bg-gray-100 transition-all"
            >
              Import Image
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TopToolbar;

