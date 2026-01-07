import React from 'react';
import { useFlowchart } from '../../context/FlowchartContext';
import './AlignmentToolbar.css';

function AlignmentToolbar() {
  const { selectedNodes, nodes, updateNodes, setStatus } = useFlowchart();

  if (selectedNodes.length < 2) {
    return null;
  }

  const selectedNodesData = nodes.filter(n => selectedNodes.includes(n.id));

  const alignLeft = () => {
    const minX = Math.min(...selectedNodesData.map(n => n.x));
    const updates = selectedNodesData.map(node => ({
      id: node.id,
      updates: { x: minX }
    }));
    updateNodes(updates);
    setStatus('Aligned left');
  };

  const alignRight = () => {
    const maxX = Math.max(...selectedNodesData.map(n => n.x + n.width));
    const updates = selectedNodesData.map(node => ({
      id: node.id,
      updates: { x: maxX - node.width }
    }));
    updateNodes(updates);
    setStatus('Aligned right');
  };

  const alignCenter = () => {
    const centers = selectedNodesData.map(n => n.x + n.width / 2);
    const avgCenter = centers.reduce((a, b) => a + b, 0) / centers.length;
    const updates = selectedNodesData.map(node => ({
      id: node.id,
      updates: { x: avgCenter - node.width / 2 }
    }));
    updateNodes(updates);
    setStatus('Aligned center');
  };

  const alignTop = () => {
    const minY = Math.min(...selectedNodesData.map(n => n.y));
    const updates = selectedNodesData.map(node => ({
      id: node.id,
      updates: { y: minY }
    }));
    updateNodes(updates);
    setStatus('Aligned top');
  };

  const alignBottom = () => {
    const maxY = Math.max(...selectedNodesData.map(n => n.y + n.height));
    const updates = selectedNodesData.map(node => ({
      id: node.id,
      updates: { y: maxY - node.height }
    }));
    updateNodes(updates);
    setStatus('Aligned bottom');
  };

  const alignMiddle = () => {
    const centers = selectedNodesData.map(n => n.y + n.height / 2);
    const avgCenter = centers.reduce((a, b) => a + b, 0) / centers.length;
    const updates = selectedNodesData.map(node => ({
      id: node.id,
      updates: { y: avgCenter - node.height / 2 }
    }));
    updateNodes(updates);
    setStatus('Aligned middle');
  };

  const distributeHorizontal = () => {
    if (selectedNodesData.length < 2) return;
    const sorted = [...selectedNodesData].sort((a, b) => a.x - b.x);
    const totalWidth = sorted[sorted.length - 1].x + sorted[sorted.length - 1].width - sorted[0].x;
    const spacing = totalWidth / (sorted.length - 1);
    let currentX = sorted[0].x;
    const updates = sorted.map((node, index) => {
      if (index === 0) return { id: node.id, updates: {} };
      currentX += spacing;
      return { id: node.id, updates: { x: Math.max(0, currentX - node.width) } };
    });
    const validUpdates = updates.filter(u => Object.keys(u.updates).length > 0);
    if (validUpdates.length > 0) {
      updateNodes(validUpdates);
      setStatus('Distributed horizontally');
    }
  };

  const distributeVertical = () => {
    if (selectedNodesData.length < 2) return;
    const sorted = [...selectedNodesData].sort((a, b) => a.y - b.y);
    const totalHeight = sorted[sorted.length - 1].y + sorted[sorted.length - 1].height - sorted[0].y;
    const spacing = totalHeight / (sorted.length - 1);
    let currentY = sorted[0].y;
    const updates = sorted.map((node, index) => {
      if (index === 0) return { id: node.id, updates: {} };
      currentY += spacing;
      return { id: node.id, updates: { y: Math.max(0, currentY - node.height) } };
    });
    const validUpdates = updates.filter(u => Object.keys(u.updates).length > 0);
    if (validUpdates.length > 0) {
      updateNodes(validUpdates);
      setStatus('Distributed vertically');
    }
  };

  return (
    <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 border-b border-t border-gray-300">
      <div className="flex items-center gap-1 px-2 border-r border-gray-300">
        <span className="text-xs font-semibold text-gray-600 mr-1">Align:</span>
        <button 
          className="px-2.5 py-1.5 bg-white border border-gray-300 rounded cursor-pointer text-sm font-medium text-gray-700 hover:bg-gray-100 hover:border-gray-400 transition-all" 
          onClick={alignLeft} 
          title="Align Left"
        >
          ◀
        </button>
        <button 
          className="px-2.5 py-1.5 bg-white border border-gray-300 rounded cursor-pointer text-sm font-medium text-gray-700 hover:bg-gray-100 hover:border-gray-400 transition-all" 
          onClick={alignCenter} 
          title="Align Center"
        >
          ⬌
        </button>
        <button 
          className="px-2.5 py-1.5 bg-white border border-gray-300 rounded cursor-pointer text-sm font-medium text-gray-700 hover:bg-gray-100 hover:border-gray-400 transition-all" 
          onClick={alignRight} 
          title="Align Right"
        >
          ▶
        </button>
        <button 
          className="px-2.5 py-1.5 bg-white border border-gray-300 rounded cursor-pointer text-sm font-medium text-gray-700 hover:bg-gray-100 hover:border-gray-400 transition-all" 
          onClick={alignTop} 
          title="Align Top"
        >
          ▲
        </button>
        <button 
          className="px-2.5 py-1.5 bg-white border border-gray-300 rounded cursor-pointer text-sm font-medium text-gray-700 hover:bg-gray-100 hover:border-gray-400 transition-all" 
          onClick={alignMiddle} 
          title="Align Middle"
        >
          ⬍
        </button>
        <button 
          className="px-2.5 py-1.5 bg-white border border-gray-300 rounded cursor-pointer text-sm font-medium text-gray-700 hover:bg-gray-100 hover:border-gray-400 transition-all" 
          onClick={alignBottom} 
          title="Align Bottom"
        >
          ▼
        </button>
      </div>
      <div className="flex items-center gap-1 px-2">
        <span className="text-xs font-semibold text-gray-600 mr-1">Distribute:</span>
        <button 
          className="px-2.5 py-1.5 bg-white border border-gray-300 rounded cursor-pointer text-sm font-medium text-gray-700 hover:bg-gray-100 hover:border-gray-400 transition-all" 
          onClick={distributeHorizontal} 
          title="Distribute Horizontally"
        >
          ⇄
        </button>
        <button 
          className="px-2.5 py-1.5 bg-white border border-gray-300 rounded cursor-pointer text-sm font-medium text-gray-700 hover:bg-gray-100 hover:border-gray-400 transition-all" 
          onClick={distributeVertical} 
          title="Distribute Vertically"
        >
          ⇅
        </button>
      </div>
    </div>
  );
}

export default AlignmentToolbar;

