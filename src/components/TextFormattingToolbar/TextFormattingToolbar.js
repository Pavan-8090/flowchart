import React from 'react';
import { useFlowchart } from '../../context/FlowchartContext';
import './TextFormattingToolbar.css';

function TextFormattingToolbar() {
  const { selectedNode, selectedNodes, nodes, updateNode, updateNodes } = useFlowchart();
  
  const selectedNodesData = selectedNodes.length > 0
    ? nodes.filter(n => selectedNodes.includes(n.id))
    : selectedNode
      ? [nodes.find(n => n.id === selectedNode)]
      : [];

  if (selectedNodesData.length === 0) {
    return null;
  }

  const handleFormat = (property, value) => {
    if (selectedNodes.length > 0 || selectedNodesData.length > 1) {
      const updates = selectedNodesData.map(node => ({
        id: node.id,
        updates: { [property]: value }
      }));
      updateNodes(updates);
      // Save state after update
      setTimeout(() => {
        // State will be saved by updateNodes
      }, 0);
    } else if (selectedNode) {
      updateNode(selectedNode, { [property]: value });
    }
  };

  const currentNode = selectedNodesData[0];

  return (
    <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 border-b border-t border-gray-300">
      <div className="flex items-center gap-1 px-2 border-r border-gray-300">
        <button
          className={`px-2.5 py-1.5 bg-white border rounded cursor-pointer text-sm font-semibold transition-all ${
            currentNode?.fontWeight === 'bold' 
              ? 'bg-blue-50 text-blue-600 border-blue-300 shadow-sm' 
              : 'border-gray-300 text-gray-700 hover:bg-gray-100 hover:border-gray-400'
          }`}
          onClick={() => handleFormat('fontWeight', currentNode?.fontWeight === 'bold' ? 'normal' : 'bold')}
          title="Bold"
        >
          <strong>B</strong>
        </button>
        <button
          className={`px-2.5 py-1.5 bg-white border rounded cursor-pointer text-sm font-semibold transition-all ${
            currentNode?.fontStyle === 'italic' 
              ? 'bg-blue-50 text-blue-600 border-blue-300 shadow-sm' 
              : 'border-gray-300 text-gray-700 hover:bg-gray-100 hover:border-gray-400'
          }`}
          onClick={() => handleFormat('fontStyle', currentNode?.fontStyle === 'italic' ? 'normal' : 'italic')}
          title="Italic"
        >
          <em>I</em>
        </button>
        <button
          className={`px-2.5 py-1.5 bg-white border rounded cursor-pointer text-sm font-semibold transition-all ${
            currentNode?.textDecoration === 'underline' 
              ? 'bg-blue-50 text-blue-600 border-blue-300 shadow-sm' 
              : 'border-gray-300 text-gray-700 hover:bg-gray-100 hover:border-gray-400'
          }`}
          onClick={() => handleFormat('textDecoration', currentNode?.textDecoration === 'underline' ? 'none' : 'underline')}
          title="Underline"
        >
          <u>U</u>
        </button>
      </div>

      <div className="flex items-center gap-1 px-2 border-r border-gray-300">
        <select
          className="px-2.5 py-1.5 bg-white border border-gray-300 rounded text-sm text-gray-700 cursor-pointer focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
          value={currentNode?.fontSize || 14}
          onChange={(e) => handleFormat('fontSize', parseInt(e.target.value))}
          title="Font Size"
        >
          <option value="10">10</option>
          <option value="12">12</option>
          <option value="14">14</option>
          <option value="16">16</option>
          <option value="18">18</option>
          <option value="20">20</option>
          <option value="24">24</option>
          <option value="28">28</option>
          <option value="32">32</option>
        </select>
      </div>

      <div className="flex items-center gap-1 px-2 border-r border-gray-300">
        <select
          className="px-2.5 py-1.5 bg-white border border-gray-300 rounded text-sm text-gray-700 cursor-pointer focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
          value={currentNode?.textAlign || 'center'}
          onChange={(e) => handleFormat('textAlign', e.target.value)}
          title="Text Alignment"
        >
          <option value="left">Left</option>
          <option value="center">Center</option>
          <option value="right">Right</option>
        </select>
      </div>

      <div className="flex items-center gap-1 px-2">
        <input
          type="color"
          value={currentNode?.textColor || '#333333'}
          onChange={(e) => handleFormat('textColor', e.target.value)}
          className="w-10 h-8 p-1 border border-gray-300 rounded cursor-pointer"
          title="Text Color"
        />
      </div>
    </div>
  );
}

export default TextFormattingToolbar;

