import React from 'react';
import { FlowchartProvider } from './context/FlowchartContext';
import TopToolbar from './components/TopToolbar/TopToolbar';
import TextFormattingToolbar from './components/TextFormattingToolbar/TextFormattingToolbar';
import AlignmentToolbar from './components/AlignmentToolbar/AlignmentToolbar';
import ShapeLibrary from './components/ShapeLibrary/ShapeLibrary';
import Canvas from './components/Canvas/Canvas';
import PropertiesPanel from './components/PropertiesPanel/PropertiesPanel';
import StatusBar from './components/StatusBar/StatusBar';
import './App.css';

function App() {
  return (
    <FlowchartProvider>
      <div className="w-screen h-screen flex flex-col overflow-hidden bg-gray-100">
        <TopToolbar />
        <TextFormattingToolbar />
        <AlignmentToolbar />
        <div className="flex-1 flex overflow-hidden relative bg-gray-100">
          <ShapeLibrary />
          <Canvas />
          <PropertiesPanel />
        </div>
        <StatusBar />
      </div>
    </FlowchartProvider>
  );
}

export default App;

