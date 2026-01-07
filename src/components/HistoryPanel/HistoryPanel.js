import React from 'react';
import { useFlowchart } from '../../context/FlowchartContext';
import './HistoryPanel.css';

function HistoryPanel() {
  const { history, historyIndex, undo, redo, setStatus } = useFlowchart();

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  return (
    <div className="history-panel">
      <div className="history-header">
        <span>History</span>
        <span className="history-count">{historyIndex + 1} / {history.length}</span>
      </div>
      <div className="history-list">
        {history.map((state, index) => {
          const isCurrent = index === historyIndex;
          const isPast = index < historyIndex;
          return (
            <div
              key={index}
              className={`history-item ${isCurrent ? 'current' : ''} ${isPast ? 'past' : ''}`}
              onClick={() => {
                if (index < historyIndex) {
                  // Undo to this point
                  const steps = historyIndex - index;
                  for (let i = 0; i < steps; i++) {
                    undo();
                  }
                  setStatus(`Reverted to step ${index + 1}`);
                } else if (index > historyIndex) {
                  // Redo to this point
                  const steps = index - historyIndex;
                  for (let i = 0; i < steps; i++) {
                    redo();
                  }
                  setStatus(`Advanced to step ${index + 1}`);
                }
              }}
            >
              <div className="history-indicator">
                {isCurrent && '●'}
                {isPast && '○'}
                {!isCurrent && !isPast && '○'}
              </div>
              <div className="history-info">
                <div className="history-step">Step {index + 1}</div>
                <div className="history-details">
                  {state.nodes?.length || 0} nodes, {state.connections?.length || 0} connections
                </div>
              </div>
            </div>
          );
        }).reverse()}
      </div>
    </div>
  );
}

export default HistoryPanel;






