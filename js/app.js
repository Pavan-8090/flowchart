// Main Application Controller
// This file coordinates all the modules and handles UI interactions

class FlowchartApp {
    constructor() {
        this.nodes = [];
        this.connections = [];
        this.selectedNode = null;
        this.selectedConnection = null;
        this.isConnecting = false;
        this.connectSource = null;
        this.isPanning = false;
        this.panStart = { x: 0, y: 0 };
        this.zoomLevel = 1;
        this.currentMode = 'select'; // select, connect, pan
        
        this.canvas = document.getElementById('canvas');
        this.nodesContainer = document.getElementById('nodesContainer');
        this.canvasContainer = document.getElementById('canvasContainer');
        
        this.initializeEventListeners();
        this.updateStatus('Ready - Drag nodes from palette or click Connect to link nodes');
    }

    initializeEventListeners() {
        // Toolbar buttons
        document.getElementById('connectBtn').addEventListener('click', () => this.toggleConnectMode());
        document.getElementById('deleteBtn').addEventListener('click', () => this.deleteSelected());
        document.getElementById('clearBtn').addEventListener('click', () => this.clearAll());
        document.getElementById('zoomInBtn').addEventListener('click', () => this.zoomIn());
        document.getElementById('zoomOutBtn').addEventListener('click', () => this.zoomOut());
        document.getElementById('resetZoomBtn').addEventListener('click', () => this.resetZoom());
        document.getElementById('saveBtn').addEventListener('click', () => this.saveFlowchart());
        document.getElementById('loadBtn').addEventListener('click', () => document.getElementById('fileInput').click());
        document.getElementById('fileInput').addEventListener('change', (e) => this.loadFlowchart(e));
        
        // Undo/Redo
        document.getElementById('undoBtn').addEventListener('click', () => HistoryManager.undo());
        document.getElementById('redoBtn').addEventListener('click', () => HistoryManager.redo());
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
        
        // Canvas panning and clicking
        this.canvasContainer.addEventListener('mousedown', (e) => {
            // Only deselect if clicking on empty canvas (not on a node)
            if (e.target === this.canvasContainer || e.target === this.canvas || 
                (e.target === this.nodesContainer && !e.target.closest('.flowchart-node'))) {
                // Small delay to allow node click to fire first
                setTimeout(() => {
                    if (!e.target.closest('.flowchart-node')) {
                        this.selectNode(null);
                        this.selectConnection(null);
                    }
                }, 10);
            }
            this.startPan(e);
        });
        this.canvasContainer.addEventListener('mousemove', (e) => this.pan(e));
        this.canvasContainer.addEventListener('mouseup', () => this.endPan());
        this.canvasContainer.addEventListener('mouseleave', () => this.endPan());
        
        // Prevent context menu on canvas
        this.canvasContainer.addEventListener('contextmenu', (e) => e.preventDefault());
        
        // Click on SVG canvas to deselect
        this.canvas.addEventListener('click', (e) => {
            if (e.target === this.canvas) {
                this.selectNode(null);
                this.selectConnection(null);
            }
        });
        
        // Node palette drag
        this.initializePaletteDrag();
    }

    initializePaletteDrag() {
        const paletteItems = document.querySelectorAll('.palette-item');
        paletteItems.forEach(item => {
            item.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('nodeType', item.dataset.type);
            });
        });
        
        this.canvasContainer.addEventListener('dragover', (e) => {
            e.preventDefault();
        });
        
        this.canvasContainer.addEventListener('drop', (e) => {
            e.preventDefault();
            const nodeType = e.dataTransfer.getData('nodeType');
            if (nodeType) {
                const rect = this.canvasContainer.getBoundingClientRect();
                const containerTransform = this.nodesContainer.style.transform;
                const translateMatch = containerTransform.match(/translate\(([^)]+)\)/);
                const translate = translateMatch ? translateMatch[1].split(',').map(v => parseFloat(v.trim()) || 0) : [0, 0];
                
                const x = (e.clientX - rect.left - translate[0]) / this.zoomLevel;
                const y = (e.clientY - rect.top - translate[1]) / this.zoomLevel;
                this.addNode(nodeType, x, y);
            }
        });
    }

    addNode(type, x, y) {
        const node = NodeManager.createNode(type, x, y);
        this.nodes.push(node);
        HistoryManager.saveState(this.getState());
        this.updateStatus(`Added ${type} node`);
    }

    toggleConnectMode() {
        this.isConnecting = !this.isConnecting;
        const btn = document.getElementById('connectBtn');
        if (this.isConnecting) {
            btn.style.background = '#27ae60';
            this.canvasContainer.classList.add('connecting');
            this.updateStatus('Connect mode: Click two nodes to connect them');
        } else {
            btn.style.background = '#34495e';
            this.canvasContainer.classList.remove('connecting');
            this.connectSource = null;
            this.updateStatus('Connect mode disabled');
        }
    }

    startPan(e) {
        // Only pan if clicking on empty canvas area (not on a node)
        if (e.target === this.canvasContainer || e.target === this.canvas || e.target === this.nodesContainer) {
            if (e.button === 0 || e.button === 1) { // Left or middle mouse button
                this.isPanning = true;
                this.panStart = { x: e.clientX, y: e.clientY };
                this.canvasContainer.classList.add('panning');
            }
        }
    }

    pan(e) {
        if (this.isPanning) {
            const dx = e.clientX - this.panStart.x;
            const dy = e.clientY - this.panStart.y;
            
            const currentTransform = this.nodesContainer.style.transform.match(/translate\(([^)]+)\)/) || ['', '0px, 0px'];
            const currentTranslate = currentTransform[1].split(',').map(v => parseFloat(v.trim()) || 0);
            
            this.nodesContainer.style.transform = 
                `translate(${currentTranslate[0] + dx}px, ${currentTranslate[1] + dy}px) scale(${this.zoomLevel})`;
            
            this.panStart = { x: e.clientX, y: e.clientY };
        }
    }

    endPan() {
        this.isPanning = false;
        this.canvasContainer.classList.remove('panning');
    }

    zoomIn() {
        this.zoomLevel = Math.min(this.zoomLevel + 0.1, 3);
        this.applyZoom();
    }

    zoomOut() {
        this.zoomLevel = Math.max(this.zoomLevel - 0.1, 0.3);
        this.applyZoom();
    }

    resetZoom() {
        this.zoomLevel = 1;
        this.applyZoom();
        // Reset pan position
        this.nodesContainer.style.transform = `translate(0px, 0px) scale(1)`;
    }

    applyZoom() {
        const currentTransform = this.nodesContainer.style.transform.match(/translate\(([^)]+)\)/) || ['', '0px, 0px'];
        const translate = currentTransform[1];
        this.nodesContainer.style.transform = `translate(${translate}) scale(${this.zoomLevel})`;
        document.getElementById('zoomLevel').textContent = `Zoom: ${Math.round(this.zoomLevel * 100)}%`;
        
        // Update all connections when zoom changes
        ConnectionManager.connections.forEach(conn => {
            ConnectionManager.updateConnection(conn);
        });
    }

    deleteSelected() {
        if (this.selectedNode) {
            NodeManager.deleteNode(this.selectedNode);
            this.nodes = this.nodes.filter(n => n.id !== this.selectedNode.id);
            ConnectionManager.removeConnectionsForNode(this.selectedNode.id);
            this.selectedNode = null;
            HistoryManager.saveState(this.getState());
            this.updateStatus('Node deleted');
        } else if (this.selectedConnection) {
            ConnectionManager.deleteConnection(this.selectedConnection);
            this.connections = this.connections.filter(c => c.id !== this.selectedConnection.id);
            this.selectedConnection = null;
            HistoryManager.saveState(this.getState());
            this.updateStatus('Connection deleted');
        }
    }

    clearAll() {
        if (confirm('Are you sure you want to clear all nodes and connections?')) {
            this.nodes = [];
            this.connections = [];
            this.selectedNode = null;
            this.selectedConnection = null;
            NodeManager.clearAll();
            ConnectionManager.clearAll();
            HistoryManager.saveState(this.getState());
            this.updateStatus('Canvas cleared');
        }
    }

    handleKeyboard(e) {
        // Delete key
        if (e.key === 'Delete' || e.key === 'Backspace') {
            if (this.selectedNode || this.selectedConnection) {
                this.deleteSelected();
            }
        }
        // Escape to cancel connect mode
        if (e.key === 'Escape') {
            if (this.isConnecting) {
                this.toggleConnectMode();
            }
        }
        // Ctrl+Z for undo, Ctrl+Y for redo
        if (e.ctrlKey || e.metaKey) {
            if (e.key === 'z' && !e.shiftKey) {
                e.preventDefault();
                HistoryManager.undo();
            } else if (e.key === 'y' || (e.key === 'z' && e.shiftKey)) {
                e.preventDefault();
                HistoryManager.redo();
            } else if (e.key === 's') {
                e.preventDefault();
                this.saveFlowchart();
            }
        }
    }

    saveFlowchart() {
        const state = this.getState();
        StorageManager.save(state);
        StorageManager.exportToFile(state);
        this.updateStatus('Flowchart saved and downloaded');
    }

    loadFlowchart(event) {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const state = JSON.parse(e.target.result);
                    this.loadState(state);
                    this.updateStatus('Flowchart loaded from file');
                } catch (error) {
                    alert('Error loading file: ' + error.message);
                }
            };
            reader.readAsText(file);
        }
    }

    getState() {
        return {
            nodes: this.nodes.map(n => ({
                id: n.id,
                type: n.type,
                x: n.x,
                y: n.y,
                text: n.text
            })),
            connections: this.connections.map(c => ({
                id: c.id,
                from: c.from,
                to: c.to,
                fromPoint: c.fromPoint,
                toPoint: c.toPoint
            })),
            zoom: this.zoomLevel
        };
    }

    loadState(state) {
        // Clear current state
        this.nodes = [];
        this.connections = [];
        NodeManager.clearAll();
        ConnectionManager.clearAll();
        
        // Extract max node and connection IDs to restore counters
        let maxNodeId = 0;
        let maxConnId = 0;
        
        state.nodes.forEach(nodeData => {
            const match = nodeData.id.match(/node-(\d+)/);
            if (match) {
                maxNodeId = Math.max(maxNodeId, parseInt(match[1]));
            }
        });
        
        state.connections.forEach(connData => {
            const match = connData.id.match(/connection-(\d+)/);
            if (match) {
                maxConnId = Math.max(maxConnId, parseInt(match[1]));
            }
        });
        
        NodeManager.nodeCounter = maxNodeId;
        ConnectionManager.connectionCounter = maxConnId;
        
        // Load nodes
        state.nodes.forEach(nodeData => {
            const node = NodeManager.createNode(nodeData.type, nodeData.x, nodeData.y, nodeData.text, nodeData.id);
            this.nodes.push(node);
        });
        
        // Load connections
        state.connections.forEach(connData => {
            const connection = ConnectionManager.createConnection(
                connData.from,
                connData.to,
                connData.fromPoint,
                connData.toPoint,
                connData.id
            );
            this.connections.push(connection);
        });
        
        // Restore zoom
        if (state.zoom) {
            this.zoomLevel = state.zoom;
            this.applyZoom();
        }
        
        // Update all connections after loading
        ConnectionManager.connections.forEach(conn => {
            ConnectionManager.updateConnection(conn);
        });
        
        HistoryManager.saveState(this.getState());
    }

    updateStatus(message) {
        document.getElementById('statusText').textContent = message;
    }

    // Methods called by other modules
    selectNode(node) {
        if (this.selectedNode && this.selectedNode !== node) {
            this.selectedNode.classList.remove('selected');
        }
        this.selectedNode = node;
        if (node) {
            node.classList.add('selected');
            this.selectedConnection = null;
        }
    }

    selectConnection(connection) {
        if (this.selectedConnection && this.selectedConnection !== connection) {
            this.selectedConnection.classList.remove('selected');
        }
        this.selectedConnection = connection;
        if (connection) {
            connection.classList.add('selected');
            this.selectedNode = null;
        }
    }

    handleNodeClick(node, e) {
        e.stopPropagation();
        
        if (this.isConnecting) {
            if (!this.connectSource) {
                this.connectSource = node;
                node.classList.add('selected');
                this.updateStatus('Click another node to complete connection');
            } else if (this.connectSource !== node) {
                // Create connection
                const fromPoint = this.getConnectionPoint(this.connectSource, node);
                const toPoint = this.getConnectionPoint(node, this.connectSource);
                const connection = ConnectionManager.createConnection(
                    this.connectSource.id,
                    node.id,
                    fromPoint,
                    toPoint
                );
                this.connections.push(connection);
                this.connectSource.classList.remove('selected');
                this.connectSource = null;
                this.toggleConnectMode();
                HistoryManager.saveState(this.getState());
                this.updateStatus('Nodes connected');
            }
        } else {
            this.selectNode(node);
        }
    }

    getConnectionPoint(fromNode, toNode) {
        // Determine which connection point to use based on relative positions
        const fromRect = fromNode.getBoundingClientRect();
        const toRect = toNode.getBoundingClientRect();
        const containerRect = this.canvasContainer.getBoundingClientRect();
        
        const fromCenter = {
            x: (fromRect.left + fromRect.width / 2 - containerRect.left) / this.zoomLevel,
            y: (fromRect.top + fromRect.height / 2 - containerRect.top) / this.zoomLevel
        };
        
        const toCenter = {
            x: (toRect.left + toRect.width / 2 - containerRect.left) / this.zoomLevel,
            y: (toRect.top + toRect.height / 2 - containerRect.top) / this.zoomLevel
        };
        
        const dx = toCenter.x - fromCenter.x;
        const dy = toCenter.y - fromCenter.y;
        
        // Determine which side of fromNode is closest to toNode
        if (Math.abs(dy) > Math.abs(dx)) {
            return dy > 0 ? 'bottom' : 'top';
        } else {
            return dx > 0 ? 'right' : 'left';
        }
    }
}

// Initialize the application when DOM is loaded
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new FlowchartApp();
    
    // Make app globally available for other modules
    window.FlowchartApp = app;
    
    // Save initial empty state to history
    HistoryManager.saveState(app.getState());
    
    // Try to load from localStorage on startup
    const savedState = StorageManager.load();
    if (savedState) {
        if (confirm('Load previously saved flowchart?')) {
            app.loadState(savedState);
        }
    }
});

