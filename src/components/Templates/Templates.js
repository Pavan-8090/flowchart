import React, { useState } from 'react';
import { useFlowchart } from '../../context/FlowchartContext';
import './Templates.css';

const TEMPLATES = {
  'Basic Flowchart': {
    nodes: [
      { id: 'start', type: 'start', shape: 'ellipse', x: 200, y: 100, width: 120, height: 70, text: 'Start', color: '#27ae60' },
      { id: 'process1', type: 'process', shape: 'rect', x: 200, y: 200, width: 120, height: 70, text: 'Process', color: '#3498db' },
      { id: 'decision', type: 'decision', shape: 'diamond', x: 200, y: 300, width: 120, height: 70, text: 'Decision?', color: '#e74c3c' },
      { id: 'end', type: 'end', shape: 'ellipse', x: 200, y: 400, width: 120, height: 70, text: 'End', color: '#9b59b6' }
    ],
    connections: [
      { id: 'c1', from: 'start', to: 'process1', fromPoint: 'bottom', toPoint: 'top' },
      { id: 'c2', from: 'process1', to: 'decision', fromPoint: 'bottom', toPoint: 'top' },
      { id: 'c3', from: 'decision', to: 'end', fromPoint: 'bottom', toPoint: 'top' }
    ]
  },
  'Decision Tree': {
    nodes: [
      { id: 'start', type: 'start', shape: 'ellipse', x: 300, y: 50, width: 120, height: 70, text: 'Start', color: '#27ae60' },
      { id: 'decision', type: 'decision', shape: 'diamond', x: 300, y: 150, width: 120, height: 70, text: 'Decision?', color: '#e74c3c' },
      { id: 'yes', type: 'process', shape: 'rect', x: 150, y: 250, width: 120, height: 70, text: 'Yes Path', color: '#3498db' },
      { id: 'no', type: 'process', shape: 'rect', x: 450, y: 250, width: 120, height: 70, text: 'No Path', color: '#3498db' },
      { id: 'end1', type: 'end', shape: 'ellipse', x: 150, y: 350, width: 120, height: 70, text: 'End', color: '#9b59b6' },
      { id: 'end2', type: 'end', shape: 'ellipse', x: 450, y: 350, width: 120, height: 70, text: 'End', color: '#9b59b6' }
    ],
    connections: [
      { id: 'c1', from: 'start', to: 'decision', fromPoint: 'bottom', toPoint: 'top' },
      { id: 'c2', from: 'decision', to: 'yes', fromPoint: 'left', toPoint: 'top' },
      { id: 'c3', from: 'decision', to: 'no', fromPoint: 'right', toPoint: 'top' },
      { id: 'c4', from: 'yes', to: 'end1', fromPoint: 'bottom', toPoint: 'top' },
      { id: 'c5', from: 'no', to: 'end2', fromPoint: 'bottom', toPoint: 'top' }
    ]
  },
  'Process Flow': {
    nodes: [
      { id: 'start', type: 'start', shape: 'ellipse', x: 100, y: 100, width: 120, height: 70, text: 'Start', color: '#27ae60' },
      { id: 'p1', type: 'process', shape: 'rect', x: 250, y: 100, width: 120, height: 70, text: 'Step 1', color: '#3498db' },
      { id: 'p2', type: 'process', shape: 'rect', x: 400, y: 100, width: 120, height: 70, text: 'Step 2', color: '#3498db' },
      { id: 'p3', type: 'process', shape: 'rect', x: 550, y: 100, width: 120, height: 70, text: 'Step 3', color: '#3498db' },
      { id: 'end', type: 'end', shape: 'ellipse', x: 700, y: 100, width: 120, height: 70, text: 'End', color: '#9b59b6' }
    ],
    connections: [
      { id: 'c1', from: 'start', to: 'p1', fromPoint: 'right', toPoint: 'left' },
      { id: 'c2', from: 'p1', to: 'p2', fromPoint: 'right', toPoint: 'left' },
      { id: 'c3', from: 'p2', to: 'p3', fromPoint: 'right', toPoint: 'left' },
      { id: 'c4', from: 'p3', to: 'end', fromPoint: 'right', toPoint: 'left' }
    ]
  }
};

function Templates() {
  const [isOpen, setIsOpen] = useState(false);
  const { loadFlowchart, setStatus, clearAll } = useFlowchart();

  const loadTemplate = (templateName) => {
    if (window.confirm('This will replace your current flowchart. Continue?')) {
      clearAll();
      const template = TEMPLATES[templateName];
      if (template) {
        // Generate unique IDs
        const nodeIdMap = {};
        const newNodes = template.nodes.map(node => {
          const newId = `node-${Date.now()}-${Math.random()}`;
          nodeIdMap[node.id] = newId;
          return { ...node, id: newId };
        });
        const newConnections = template.connections.map(conn => ({
          ...conn,
          id: `conn-${Date.now()}-${Math.random()}`,
          from: nodeIdMap[conn.from],
          to: nodeIdMap[conn.to]
        }));
        loadFlowchart({ nodes: newNodes, connections: newConnections });
        setStatus(`Loaded template: ${templateName}`);
        setIsOpen(false);
      }
    }
  };

  return (
    <div className="templates-container">
      <button
        className="templates-toggle"
        onClick={() => setIsOpen(!isOpen)}
        title="Templates"
      >
        📋 Templates
      </button>
      {isOpen && (
        <div className="templates-dropdown">
          <div className="templates-header">Choose a Template</div>
          {Object.keys(TEMPLATES).map(name => (
            <div
              key={name}
              className="template-item"
              onClick={() => loadTemplate(name)}
            >
              {name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Templates;






