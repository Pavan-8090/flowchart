import React from 'react';
import { useFlowchart } from '../../context/FlowchartContext';
import './PropertiesPanel.css';

function PropertiesPanel() {
  const { selectedNode, selectedNodes, nodes, updateNode, selectedConnection, connections, updateConnection } = useFlowchart();
  
  const node = nodes.find(n => n.id === selectedNode);
  const connection = connections.find(c => c.id === selectedConnection);
  
  if (!node && !connection) {
    return (
      <div className="w-72 bg-white border-l border-gray-300 flex flex-col overflow-hidden shadow-sm">
        <div className="px-4 py-3 bg-gray-50 border-b border-gray-300">
          <h3 className="text-sm font-semibold text-gray-800 m-0">Properties</h3>
        </div>
        <div className="flex-1 overflow-y-auto p-4 bg-white scrollbar-thin">
          <p className="text-gray-400 text-sm text-center mt-10 font-medium">No selection</p>
          {selectedNodes.length > 1 && (
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded">
              <p className="text-sm font-medium text-blue-800">{selectedNodes.length} nodes selected</p>
              <p className="text-xs text-blue-600 mt-1">Use alignment tools to align multiple nodes</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (connection) {
    return (
      <div className="w-72 bg-white border-l border-gray-300 flex flex-col overflow-hidden shadow-sm">
        <div className="px-4 py-3 bg-gray-50 border-b border-gray-300">
          <h3 className="text-sm font-semibold text-gray-800 m-0">Connection Properties</h3>
        </div>
        <div className="flex-1 overflow-y-auto p-4 bg-white scrollbar-thin">
          <div className="mb-5">
            <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Label</label>
            <input
              type="text"
              value={connection.label || ''}
              onChange={(e) => updateConnection(connection.id, { label: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded text-sm text-gray-800 bg-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
              placeholder="Connection label"
            />
          </div>
          <div className="mb-5">
            <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Line Width</label>
            <input
              type="number"
              value={connection.strokeWidth || 2}
              onChange={(e) => updateConnection(connection.id, { strokeWidth: parseInt(e.target.value) || 2 })}
              className="w-full px-3 py-2 border border-gray-300 rounded text-sm text-gray-800 bg-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
              min="1"
              max="10"
            />
          </div>
          <div className="mb-5">
            <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Line Color</label>
            <input
              type="color"
              value={connection.strokeColor || '#666666'}
              onChange={(e) => updateConnection(connection.id, { strokeColor: e.target.value })}
              className="w-full h-10 p-1 border border-gray-300 rounded cursor-pointer"
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-72 bg-white border-l border-gray-300 flex flex-col overflow-hidden shadow-sm">
      <div className="px-4 py-3 bg-gray-50 border-b border-gray-300">
        <h3 className="text-sm font-semibold text-gray-800 m-0">Properties</h3>
      </div>
      <div className="flex-1 overflow-y-auto p-4 bg-white scrollbar-thin">
        <div className="mb-5">
          <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Text</label>
          <input
            type="text"
            value={node.text || ''}
            onChange={(e) => updateNode(node.id, { text: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded text-sm text-gray-800 bg-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
          />
        </div>
        
        <div className="mb-5">
          <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Font Size</label>
          <input
            type="number"
            value={node.fontSize || 14}
            onChange={(e) => updateNode(node.id, { fontSize: parseInt(e.target.value) || 14 })}
            className="w-full px-3 py-2 border border-gray-300 rounded text-sm text-gray-800 bg-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
            min="8"
            max="72"
          />
        </div>

        <div className="mb-5">
          <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Font Weight</label>
          <select
            value={node.fontWeight || 'normal'}
            onChange={(e) => updateNode(node.id, { fontWeight: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded text-sm text-gray-800 bg-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
          >
            <option value="normal">Normal</option>
            <option value="bold">Bold</option>
            <option value="600">Semi-Bold</option>
          </select>
        </div>
        
        <div className="mb-5">
          <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Width</label>
          <input
            type="number"
            value={node.width || 120}
            onChange={(e) => updateNode(node.id, { width: parseInt(e.target.value) || 120 })}
            className="w-full px-3 py-2 border border-gray-300 rounded text-sm text-gray-800 bg-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
            min="50"
            max="500"
          />
        </div>
        
        <div className="mb-5">
          <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Height</label>
          <input
            type="number"
            value={node.height || 70}
            onChange={(e) => updateNode(node.id, { height: parseInt(e.target.value) || 70 })}
            className="w-full px-3 py-2 border border-gray-300 rounded text-sm text-gray-800 bg-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
            min="30"
            max="500"
          />
        </div>
        
        <div className="mb-5">
          <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Background Color</label>
          <input
            type="color"
            value={node.color || '#ffffff'}
            onChange={(e) => updateNode(node.id, { color: e.target.value })}
            className="w-full h-10 p-1 border border-gray-300 rounded cursor-pointer"
          />
        </div>

        <div className="mb-5">
          <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Text Color</label>
          <input
            type="color"
            value={node.textColor || '#333333'}
            onChange={(e) => updateNode(node.id, { textColor: e.target.value })}
            className="w-full h-10 p-1 border border-gray-300 rounded cursor-pointer"
          />
        </div>

        <div className="mb-5">
          <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Border Width</label>
          <input
            type="number"
            value={node.borderWidth || 1}
            onChange={(e) => updateNode(node.id, { borderWidth: parseInt(e.target.value) || 1 })}
            className="w-full px-3 py-2 border border-gray-300 rounded text-sm text-gray-800 bg-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
            min="0"
            max="10"
          />
        </div>

        <div className="mb-5">
          <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Border Color</label>
          <input
            type="color"
            value={node.borderColor || '#bdbdbd'}
            onChange={(e) => updateNode(node.id, { borderColor: e.target.value })}
            className="w-full h-10 p-1 border border-gray-300 rounded cursor-pointer"
          />
        </div>

        <div className="mb-5">
          <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Opacity</label>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={node.opacity || 1}
              onChange={(e) => updateNode(node.id, { opacity: parseFloat(e.target.value) })}
              className="flex-1"
            />
            <span className="text-sm text-gray-600 font-medium min-w-[3ch]">{(node.opacity || 1).toFixed(1)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PropertiesPanel;
