import React, { createContext, useContext, useReducer, useCallback, useEffect, useRef } from 'react';

const FlowchartContext = createContext();

// Initial state
const initialState = {
  nodes: [],
  connections: [],
  selectedNode: null,
  selectedNodes: [], // Multi-select
  selectedConnection: null,
  isConnecting: false,
  connectSource: null,
  zoom: 1,
  pan: { x: 0, y: 0 },
  history: [],
  historyIndex: -1,
  status: 'Ready',
  clipboard: null,
  searchQuery: '',
  searchResults: [],
  showGrid: true,
  snapToGrid: false,
  gridSize: 20
};

// Action types
const ActionTypes = {
  ADD_NODE: 'ADD_NODE',
  UPDATE_NODE: 'UPDATE_NODE',
  UPDATE_NODES: 'UPDATE_NODES',
  DELETE_NODE: 'DELETE_NODE',
  DELETE_NODES: 'DELETE_NODES',
  SELECT_NODE: 'SELECT_NODE',
  SELECT_NODES: 'SELECT_NODES',
  DESELECT_NODE: 'DESELECT_NODE',
  DESELECT_ALL: 'DESELECT_ALL',
  ADD_CONNECTION: 'ADD_CONNECTION',
  UPDATE_CONNECTION: 'UPDATE_CONNECTION',
  DELETE_CONNECTION: 'DELETE_CONNECTION',
  SELECT_CONNECTION: 'SELECT_CONNECTION',
  SET_CONNECTING: 'SET_CONNECTING',
  SET_CONNECT_SOURCE: 'SET_CONNECT_SOURCE',
  SET_ZOOM: 'SET_ZOOM',
  SET_PAN: 'SET_PAN',
  SET_STATUS: 'SET_STATUS',
  SAVE_STATE: 'SAVE_STATE',
  LOAD_STATE: 'LOAD_STATE',
  UNDO: 'UNDO',
  REDO: 'REDO',
  CLEAR_ALL: 'CLEAR_ALL',
  COPY: 'COPY',
  PASTE: 'PASTE',
  SET_SEARCH_QUERY: 'SET_SEARCH_QUERY',
  SET_GRID: 'SET_GRID',
  SET_SNAP_TO_GRID: 'SET_SNAP_TO_GRID'
};

// Reducer
function flowchartReducer(state, action) {
  switch (action.type) {
    case ActionTypes.ADD_NODE:
      return {
        ...state,
        nodes: [...state.nodes, action.payload],
        selectedNode: action.payload.id
      };

    case ActionTypes.UPDATE_NODE:
      return {
        ...state,
        nodes: state.nodes.map(node =>
          node.id === action.payload.id ? { ...node, ...action.payload.updates } : node
        )
      };

    case ActionTypes.DELETE_NODE:
      return {
        ...state,
        nodes: state.nodes.filter(node => node.id !== action.payload),
        connections: state.connections.filter(
          conn => conn.from !== action.payload && conn.to !== action.payload
        ),
        selectedNode: state.selectedNode === action.payload ? null : state.selectedNode
      };

    case ActionTypes.SELECT_NODE:
      return {
        ...state,
        selectedNode: action.payload,
        selectedNodes: action.payload ? [action.payload] : [],
        selectedConnection: null
      };

    case ActionTypes.SELECT_NODES:
      return {
        ...state,
        selectedNodes: action.payload,
        selectedNode: action.payload.length === 1 ? action.payload[0] : null,
        selectedConnection: null
      };

    case ActionTypes.DESELECT_NODE:
      return {
        ...state,
        selectedNode: null,
        selectedNodes: []
      };

    case ActionTypes.DESELECT_ALL:
      return {
        ...state,
        selectedNode: null,
        selectedNodes: [],
        selectedConnection: null
      };

    case ActionTypes.UPDATE_NODES:
      return {
        ...state,
        nodes: state.nodes.map(node => {
          const update = action.payload.find(u => u.id === node.id);
          return update ? { ...node, ...update.updates } : node;
        })
      };

    case ActionTypes.DELETE_NODES:
      return {
        ...state,
        nodes: state.nodes.filter(node => !action.payload.includes(node.id)),
        connections: state.connections.filter(
          conn => !action.payload.includes(conn.from) && !action.payload.includes(conn.to)
        ),
        selectedNode: null,
        selectedNodes: []
      };

    case ActionTypes.UPDATE_CONNECTION:
      return {
        ...state,
        connections: state.connections.map(conn =>
          conn.id === action.payload.id ? { ...conn, ...action.payload.updates } : conn
        )
      };

    case ActionTypes.ADD_CONNECTION:
      return {
        ...state,
        connections: [...state.connections, action.payload],
        isConnecting: false,
        connectSource: null
      };

    case ActionTypes.DELETE_CONNECTION:
      return {
        ...state,
        connections: state.connections.filter(conn => conn.id !== action.payload),
        selectedConnection: state.selectedConnection === action.payload ? null : state.selectedConnection
      };

    case ActionTypes.SELECT_CONNECTION:
      return {
        ...state,
        selectedConnection: action.payload,
        selectedNode: null
      };

    case ActionTypes.SET_CONNECTING:
      return {
        ...state,
        isConnecting: action.payload,
        connectSource: action.payload ? state.connectSource : null
      };

    case ActionTypes.SET_CONNECT_SOURCE:
      return {
        ...state,
        connectSource: action.payload
      };

    case ActionTypes.SET_ZOOM:
      return {
        ...state,
        zoom: action.payload
      };

    case ActionTypes.SET_PAN:
      return {
        ...state,
        pan: action.payload
      };

    case ActionTypes.SET_STATUS:
      return {
        ...state,
        status: action.payload
      };

    case ActionTypes.SAVE_STATE:
      const newHistory = state.history.slice(0, state.historyIndex + 1);
      newHistory.push({
        nodes: JSON.parse(JSON.stringify(state.nodes)),
        connections: JSON.parse(JSON.stringify(state.connections))
      });
      return {
        ...state,
        history: newHistory.slice(-50), // Keep last 50 states
        historyIndex: newHistory.length - 1
      };

    case ActionTypes.LOAD_STATE:
      return {
        ...state,
        nodes: JSON.parse(JSON.stringify(action.payload.nodes)),
        connections: JSON.parse(JSON.stringify(action.payload.connections)),
        selectedNode: null,
        selectedConnection: null
      };

    case ActionTypes.UNDO:
      if (state.historyIndex > 0) {
        const prevState = state.history[state.historyIndex - 1];
        return {
          ...state,
          historyIndex: state.historyIndex - 1,
          nodes: JSON.parse(JSON.stringify(prevState.nodes)),
          connections: JSON.parse(JSON.stringify(prevState.connections)),
          selectedNode: null,
          selectedConnection: null
        };
      }
      return state;

    case ActionTypes.REDO:
      if (state.historyIndex < state.history.length - 1) {
        const nextState = state.history[state.historyIndex + 1];
        return {
          ...state,
          historyIndex: state.historyIndex + 1,
          nodes: JSON.parse(JSON.stringify(nextState.nodes)),
          connections: JSON.parse(JSON.stringify(nextState.connections)),
          selectedNode: null,
          selectedConnection: null
        };
      }
      return state;

    case ActionTypes.CLEAR_ALL:
      return {
        ...initialState,
        history: [],
        historyIndex: -1
      };

    case ActionTypes.COPY:
      return {
        ...state,
        clipboard: action.payload
      };

    case ActionTypes.PASTE:
      const pastedNodes = action.payload.map(node => ({
        ...node,
        id: `node-${Date.now()}-${Math.random()}`,
        x: node.x + 50,
        y: node.y + 50
      }));
      return {
        ...state,
        nodes: [...state.nodes, ...pastedNodes],
        selectedNodes: pastedNodes.map(n => n.id)
      };

    case ActionTypes.SET_SEARCH_QUERY:
      const query = action.payload.toLowerCase();
      const results = query ? state.nodes
        .map((node, index) => ({ node, index }))
        .filter(({ node }) => 
          (node.text || '').toLowerCase().includes(query) ||
          (node.type || '').toLowerCase().includes(query)
        )
        .map(({ node }) => node.id) : [];
      return {
        ...state,
        searchQuery: action.payload,
        searchResults: results
      };

    case ActionTypes.SET_GRID:
      return {
        ...state,
        showGrid: action.payload
      };

    case ActionTypes.SET_SNAP_TO_GRID:
      return {
        ...state,
        snapToGrid: action.payload
      };

    default:
      return state;
  }
}

// Provider component
export function FlowchartProvider({ children }) {
  const [state, dispatch] = useReducer(flowchartReducer, initialState);
  const updateTimeoutRef = useRef(null);
  const lastUpdateRef = useRef(null);

  // Auto-save to localStorage with debouncing
  const autoSave = useCallback(() => {
    if (updateTimeoutRef.current) {
      clearTimeout(updateTimeoutRef.current);
    }
    
    updateTimeoutRef.current = setTimeout(() => {
      const currentState = {
        nodes: JSON.parse(JSON.stringify(state.nodes)),
        connections: JSON.parse(JSON.stringify(state.connections)),
        zoom: state.zoom,
        pan: state.pan,
        timestamp: Date.now()
      };
      localStorage.setItem('flowchart_autosave', JSON.stringify(currentState));
      lastUpdateRef.current = Date.now();
      // Show brief status update
      dispatch({ type: ActionTypes.SET_STATUS, payload: 'Auto-saved' });
      setTimeout(() => {
        dispatch({ type: ActionTypes.SET_STATUS, payload: 'Ready' });
      }, 2000);
    }, 500); // Debounce for 500ms
  }, [state.nodes, state.connections, state.zoom, state.pan]);

  // Actions with auto-save
  const addNode = useCallback((node) => {
    dispatch({ type: ActionTypes.ADD_NODE, payload: node });
    dispatch({ type: ActionTypes.SAVE_STATE });
    autoSave();
  }, [autoSave]);

  const updateNode = useCallback((id, updates) => {
    dispatch({ type: ActionTypes.UPDATE_NODE, payload: { id, updates } });
    dispatch({ type: ActionTypes.SAVE_STATE });
    autoSave();
  }, [autoSave]);

  const deleteNode = useCallback((id) => {
    dispatch({ type: ActionTypes.DELETE_NODE, payload: id });
    dispatch({ type: ActionTypes.SAVE_STATE });
    autoSave();
  }, [autoSave]);

  const selectNode = useCallback((id) => {
    dispatch({ type: ActionTypes.SELECT_NODE, payload: id });
  }, []);

  const deselectNode = useCallback(() => {
    dispatch({ type: ActionTypes.DESELECT_NODE });
  }, []);

  const addConnection = useCallback((connection) => {
    dispatch({ type: ActionTypes.ADD_CONNECTION, payload: connection });
    dispatch({ type: ActionTypes.SAVE_STATE });
    autoSave();
  }, [autoSave]);

  const deleteConnection = useCallback((id) => {
    dispatch({ type: ActionTypes.DELETE_CONNECTION, payload: id });
    dispatch({ type: ActionTypes.SAVE_STATE });
    autoSave();
  }, [autoSave]);

  const selectConnection = useCallback((id) => {
    dispatch({ type: ActionTypes.SELECT_CONNECTION, payload: id });
  }, []);

  const setConnecting = useCallback((isConnecting) => {
    dispatch({ type: ActionTypes.SET_CONNECTING, payload: isConnecting });
  }, []);

  const setConnectSource = useCallback((nodeId) => {
    dispatch({ type: ActionTypes.SET_CONNECT_SOURCE, payload: nodeId });
  }, []);

  const setZoom = useCallback((zoom) => {
    dispatch({ type: ActionTypes.SET_ZOOM, payload: zoom });
    autoSave();
  }, [autoSave]);

  const setPan = useCallback((pan) => {
    dispatch({ type: ActionTypes.SET_PAN, payload: pan });
    // Don't auto-save on every pan movement, only on pan end
  }, []);

  const setStatus = useCallback((status) => {
    dispatch({ type: ActionTypes.SET_STATUS, payload: status });
  }, []);

  const undo = useCallback(() => {
    dispatch({ type: ActionTypes.UNDO });
  }, []);

  const redo = useCallback(() => {
    dispatch({ type: ActionTypes.REDO });
  }, []);

  const clearAll = useCallback(() => {
    if (window.confirm('Are you sure you want to clear all?')) {
      dispatch({ type: ActionTypes.CLEAR_ALL });
    }
  }, []);

  const selectNodes = useCallback((nodeIds) => {
    dispatch({ type: ActionTypes.SELECT_NODES, payload: nodeIds });
  }, []);

  const deselectAll = useCallback(() => {
    dispatch({ type: ActionTypes.DESELECT_ALL });
  }, []);

  const updateNodes = useCallback((updates) => {
    if (updates && updates.length > 0) {
      dispatch({ type: ActionTypes.UPDATE_NODES, payload: updates });
      dispatch({ type: ActionTypes.SAVE_STATE });
      autoSave();
    }
  }, [autoSave]);

  const deleteNodes = useCallback((nodeIds) => {
    dispatch({ type: ActionTypes.DELETE_NODES, payload: nodeIds });
    dispatch({ type: ActionTypes.SAVE_STATE });
    autoSave();
  }, [autoSave]);

  const updateConnection = useCallback((id, updates) => {
    dispatch({ type: ActionTypes.UPDATE_CONNECTION, payload: { id, updates } });
    dispatch({ type: ActionTypes.SAVE_STATE });
    autoSave();
  }, [autoSave]);

  const copy = useCallback(() => {
    const selectedNodes = state.selectedNodes.length > 0 
      ? state.nodes.filter(n => state.selectedNodes.includes(n.id))
      : state.selectedNode 
        ? [state.nodes.find(n => n.id === state.selectedNode)]
        : [];
    if (selectedNodes.length > 0) {
      dispatch({ type: ActionTypes.COPY, payload: selectedNodes });
      return true;
    }
    return false;
  }, [state.selectedNodes, state.selectedNode, state.nodes]);

  const paste = useCallback(() => {
    if (state.clipboard && state.clipboard.length > 0) {
      dispatch({ type: ActionTypes.PASTE, payload: state.clipboard });
      dispatch({ type: ActionTypes.SAVE_STATE });
      autoSave();
      return true;
    }
    return false;
  }, [state.clipboard, autoSave]);

  const setSearchQuery = useCallback((query) => {
    dispatch({ type: ActionTypes.SET_SEARCH_QUERY, payload: query });
  }, []);

  const setGrid = useCallback((show) => {
    dispatch({ type: ActionTypes.SET_GRID, payload: show });
  }, []);

  const setSnapToGrid = useCallback((snap) => {
    dispatch({ type: ActionTypes.SET_SNAP_TO_GRID, payload: snap });
  }, []);

  const saveFlowchart = useCallback(() => {
    const currentState = {
      nodes: JSON.parse(JSON.stringify(state.nodes)),
      connections: JSON.parse(JSON.stringify(state.connections)),
      zoom: state.zoom
    };
    const dataStr = JSON.stringify(currentState, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'flowchart.json';
    link.click();
    URL.revokeObjectURL(url);
    localStorage.setItem('flowchart_save', dataStr);
  }, [state]);

  const loadFlowchart = useCallback((data) => {
    dispatch({ type: ActionTypes.LOAD_STATE, payload: data });
    if (data.zoom) {
      dispatch({ type: ActionTypes.SET_ZOOM, payload: data.zoom });
    }
    dispatch({ type: ActionTypes.SAVE_STATE });
    autoSave();
  }, [autoSave]);

  // Load auto-saved state on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('flowchart_autosave');
      if (saved) {
        const data = JSON.parse(saved);
        if (data.nodes && data.connections) {
          loadFlowchart(data);
          dispatch({ type: ActionTypes.SET_STATUS, payload: 'Auto-saved state restored' });
        }
      }
    } catch (error) {
      console.error('Error loading auto-save:', error);
    }
  }, [loadFlowchart]); // Only run on mount

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (updateTimeoutRef.current) {
        clearTimeout(updateTimeoutRef.current);
      }
    };
  }, []);

  const value = {
    ...state,
    addNode,
    updateNode,
    updateNodes,
    deleteNode,
    deleteNodes,
    selectNode,
    selectNodes,
    deselectNode,
    deselectAll,
    addConnection,
    updateConnection,
    deleteConnection,
    selectConnection,
    setConnecting,
    setConnectSource,
    setZoom,
    setPan,
    setStatus,
    undo,
    redo,
    clearAll,
    saveFlowchart,
    loadFlowchart,
    copy,
    paste,
    setSearchQuery,
    setGrid,
    setSnapToGrid
  };

  return (
    <FlowchartContext.Provider value={value}>
      {children}
    </FlowchartContext.Provider>
  );
}

// Custom hook
export function useFlowchart() {
  const context = useContext(FlowchartContext);
  if (!context) {
    throw new Error('useFlowchart must be used within FlowchartProvider');
  }
  return context;
}

