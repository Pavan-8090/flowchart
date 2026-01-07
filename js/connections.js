// Connection Management Module
// Handles creation, deletion, and rendering of connections (arrows) between nodes

class ConnectionManager {
    static connectionCounter = 0;
    static canvas = document.getElementById('canvas');
    static connections = [];

    // Create a connection between two nodes
    static createConnection(fromNodeId, toNodeId, fromPoint = 'bottom', toPoint = 'top', id = null) {
        const connection = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        connection.id = id || `connection-${++this.connectionCounter}`;
        connection.className = 'connection-line';
        connection.dataset.from = fromNodeId;
        connection.dataset.to = toNodeId;
        connection.dataset.fromPoint = fromPoint;
        connection.dataset.toPoint = toPoint;
        
        // Store connection data
        connection.from = fromNodeId;
        connection.to = toNodeId;
        connection.fromPoint = fromPoint;
        connection.toPoint = toPoint;
        
        // Add click event to select connection
        connection.addEventListener('click', (e) => {
            e.stopPropagation();
            if (window.FlowchartApp) {
                window.FlowchartApp.selectConnection(connection);
            }
        });
        
        // Add to canvas
        this.canvas.appendChild(connection);
        this.connections.push(connection);
        
        // Update connection path
        this.updateConnection(connection);
        
        return connection;
    }

    // Update connection path based on node positions
    static updateConnection(connection) {
        const fromNode = NodeManager.getNodeById(connection.from);
        const toNode = NodeManager.getNodeById(connection.to);
        
        if (!fromNode || !toNode) {
            return;
        }
        
        const fromPos = this.getConnectionPointPosition(fromNode, connection.fromPoint);
        const toPos = this.getConnectionPointPosition(toNode, connection.toPoint);
        
        // Create a curved path
        const path = this.createCurvedPath(fromPos, toPos);
        connection.setAttribute('d', path);
    }

    // Get position of a connection point on a node
    static getConnectionPointPosition(node, point) {
        const rect = node.getBoundingClientRect();
        const containerRect = window.FlowchartApp.canvasContainer.getBoundingClientRect();
        const zoom = window.FlowchartApp.zoomLevel;
        
        // Get container transform
        const containerTransform = window.FlowchartApp.nodesContainer.style.transform;
        const translateMatch = containerTransform.match(/translate\(([^)]+)\)/);
        const translate = translateMatch ? translateMatch[1].split(',').map(v => parseFloat(v.trim()) || 0) : [0, 0];
        
        const nodeX = parseFloat(node.style.left) || 0;
        const nodeY = parseFloat(node.style.top) || 0;
        const nodeWidth = node.offsetWidth;
        const nodeHeight = node.offsetHeight;
        
        let x, y;
        
        switch (point) {
            case 'top':
                x = nodeX + nodeWidth / 2;
                y = nodeY;
                break;
            case 'bottom':
                x = nodeX + nodeWidth / 2;
                y = nodeY + nodeHeight;
                break;
            case 'left':
                x = nodeX;
                y = nodeY + nodeHeight / 2;
                break;
            case 'right':
                x = nodeX + nodeWidth;
                y = nodeY + nodeHeight / 2;
                break;
            default:
                x = nodeX + nodeWidth / 2;
                y = nodeY + nodeHeight / 2;
        }
        
        // Convert to SVG coordinates (accounting for zoom and pan)
        return {
            x: (x * zoom) + translate[0],
            y: (y * zoom) + translate[1]
        };
    }

    // Create a curved SVG path between two points
    static createCurvedPath(from, to) {
        const dx = to.x - from.x;
        const dy = to.y - from.y;
        
        // Control points for smooth curve
        const cp1x = from.x + dx * 0.5;
        const cp1y = from.y;
        const cp2x = to.x - dx * 0.5;
        const cp2y = to.y;
        
        // Use cubic Bezier curve for smooth connection
        return `M ${from.x} ${from.y} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${to.x} ${to.y}`;
    }

    // Update all connections for a specific node
    static updateConnectionsForNode(nodeId) {
        this.connections.forEach(conn => {
            if (conn.from === nodeId || conn.to === nodeId) {
                this.updateConnection(conn);
            }
        });
    }

    // Remove all connections for a node
    static removeConnectionsForNode(nodeId) {
        const toRemove = this.connections.filter(conn => 
            conn.from === nodeId || conn.to === nodeId
        );
        
        toRemove.forEach(conn => {
            this.deleteConnection(conn);
        });
        
        this.connections = this.connections.filter(conn => 
            conn.from !== nodeId && conn.to !== nodeId
        );
    }

    // Delete a connection
    static deleteConnection(connection) {
        if (connection && connection.parentElement) {
            connection.parentElement.removeChild(connection);
        }
        this.connections = this.connections.filter(c => c.id !== connection.id);
    }

    // Clear all connections
    static clearAll() {
        // Remove all connection paths except the defs (marker definition)
        const paths = this.canvas.querySelectorAll('.connection-line');
        paths.forEach(path => path.remove());
        this.connections = [];
        this.connectionCounter = 0;
    }

    // Get connection by ID
    static getConnectionById(id) {
        return this.connections.find(c => c.id === id);
    }
}

// Make ConnectionManager globally available
window.ConnectionManager = ConnectionManager;






