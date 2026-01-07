import React from 'react';
import { useFlowchart } from '../../context/FlowchartContext';
import './StatusBar.css';

function StatusBar() {
  const { status, zoom } = useFlowchart();

  return (
    <div className="h-7 bg-white border-t border-gray-300 flex items-center justify-between px-3 text-xs font-medium text-gray-600 shadow-sm z-[1000]">
      <span className="flex-1 text-gray-600 font-medium text-xs before:content-['●'] before:text-green-500 before:mr-2 before:text-[8px]">
        {status}
      </span>
      <span className="font-semibold text-gray-800 bg-gray-100 px-3 py-1 rounded border border-gray-300 text-xs">
        Zoom: {Math.round(zoom * 100)}%
      </span>
    </div>
  );
}

export default StatusBar;






