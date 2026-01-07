// Node Management Module
// Handles creation, deletion, dragging, and editing of flowchart nodes

class NodeManager {
    static nodeCounter = 0;
    static nodesContainer = document.getElementById('nodesContainer');
    static editingNode = null;

    // Create a new node
    static createNode(type, x, y, text = '', id = null) {
        const node = document.createElement('div');
        node.className = `flowchart-node ${type}`;
        node.id = id || `node-${++this.nodeCounter}`;
        node.style.left = `${x}px`;
        node.style.top = `${y}px`;
        node.textContent = text || this.getDefaultText(type);
        node.dataset.type = type;
        node.draggable = true;
        
        // Store position data
        node.x = x;
        node.y = y;
        node.type = type;
        node.text = text || this.getDefaultText(type);
        
        // Add connection points
        this.addConnectionPoints(node);
        
        // Add event listeners
        this.attachNodeEvents(node);
        
        // Append to container
        this.nodesContainer.appendChild(node);
        
        return node;
    }

    // Get default text for node type
    static getDefaultText(type) {
        const defaults = {
            'start': 'Start',
            'process': 'Process',
            'decision': 'Decision',
            'end': 'End'
        };
        return defaults[type] || 'Node';
    }

    // Add connection points to a node
    static addConnectionPoints(node) {
        const points = ['top', 'right', 'bottom', 'left'];
        points.forEach(point => {
            const pointEl = document.createElement('div');
            pointEl.className = `connection-point ${point}`;
            pointEl.dataset.point = point;
            node.appendChild(pointEl);
        });
    }

    // Attach event listeners to a node
    static attachNodeEvents(node) {
        // Click to select or connect
        node.addEventListener('click', (e) => {
            if (window.FlowchartApp) {
                window.FlowchartApp.handleNodeClick(node, e);
            }
        });
        
        // Double click to edit text
        node.addEventListener('dblclick', (e) => {
            e.stopPropagation();
            this.startEditing(node);
        });
        
        // Drag and drop
        node.addEventListener('dragstart', (e) => {
            node.classList.add('dragging');
            e.dataTransfer.effectAllowed = 'move';
        });
        
        node.addEventListener('dragend', () => {
            node.classList.remove('dragging');
        });
        
        // Manual dragging (for better control)
        let isDragging = false;
        let dragOffset = { x: 0, y: 0 };
        let hasMoved = false;
        let mouseDownPos = { x: 0, y: 0 };
        
        node.addEventListener('mousedown', (e) => {
            if (e.target.classList.contains('connection-point')) {
                return; // Don't drag when clicking connection points
            }
            e.stopPropagation(); // Prevent canvas panning
            isDragging = true;
            hasMoved = false;
            mouseDownPos = { x: e.clientX, y: e.clientY };
            const rect = node.getBoundingClientRect();
            dragOffset = {
                x: e.clientX - rect.left,
                y: e.clientY - rect.top
            };
            node.style.cursor = 'grabbing';
            node.classList.add('dragging');
        });
        
        const handleMouseMove = (e) => {
            if (isDragging && node.parentElement) {
                // Check if mouse moved significantly (more than 5px)
                const moveDistance = Math.sqrt(
                    Math.pow(e.clientX - mouseDownPos.x, 2) + 
                    Math.pow(e.clientY - mouseDownPos.y, 2)
                );
                
                if (moveDistance > 5) {
                    hasMoved = true;
                }
                
                if (hasMoved) {
                    e.preventDefault();
                    const containerRect = window.FlowchartApp.canvasContainer.getBoundingClientRect();
                    const zoom = window.FlowchartApp.zoomLevel;
                    
                    // Get current transform
                    const containerTransform = window.FlowchartApp.nodesContainer.style.transform;
                    const translateMatch = containerTransform.match(/translate\(([^)]+)\)/);
                    const translate = translateMatch ? translateMatch[1].split(',').map(v => parseFloat(v.trim()) || 0) : [0, 0];
                    
                    const newX = (e.clientX - containerRect.left - translate[0]) / zoom - dragOffset.x / zoom;
                    const newY = (e.clientY - containerRect.top - translate[1]) / zoom - dragOffset.y / zoom;
                    
                    node.style.left = `${Math.max(0, newX)}px`;
                    node.style.top = `${Math.max(0, newY)}px`;
                    node.x = newX;
                    node.y = newY;
                    
                    // Update connections in real-time while dragging
                    if (window.ConnectionManager) {
                        window.ConnectionManager.updateConnectionsForNode(node.id);
                    }
                }
            }
        };
        
        const handleMouseUp = () => {
            if (isDragging) {
                const wasDragging = hasMoved;
                isDragging = false;
                node.style.cursor = 'move';
                node.classList.remove('dragging');
                
                if (wasDragging && window.FlowchartApp) {
                    window.FlowchartApp.updateStatus('Node moved');
                    window.HistoryManager.saveState(window.FlowchartApp.getState());
                }
                
                hasMoved = false;
            }
        };
        
        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
        
        // Store handlers for cleanup if needed
        node._dragHandlers = { move: handleMouseMove, up: handleMouseUp };
    }

    // Start editing node text
    static startEditing(node) {
        this.editingNode = node;
        const editor = document.getElementById('textEditor');
        const input = document.getElementById('textInput');
        
        // Position editor near the node
        const rect = node.getBoundingClientRect();
        const containerRect = window.FlowchartApp.canvasContainer.getBoundingClientRect();
        editor.style.left = `${rect.left - containerRect.left + rect.width / 2}px`;
        editor.style.top = `${rect.top - containerRect.top - 40}px`;
        editor.style.display = 'flex';
        
        input.value = node.textContent;
        input.focus();
        input.select();
        
        // Save button
        const saveBtn = document.getElementById('textSaveBtn');
        const cancelBtn = document.getElementById('textCancelBtn');
        
        const save = () => {
            const newText = input.value.trim() || this.getDefaultText(node.dataset.type);
            node.textContent = newText;
            node.text = newText;
            editor.style.display = 'none';
            this.editingNode = null;
            if (window.FlowchartApp) {
                window.HistoryManager.saveState(window.FlowchartApp.getState());
                window.FlowchartApp.updateStatus('Text updated');
            }
        };
        
        const cancel = () => {
            editor.style.display = 'none';
            this.editingNode = null;
        };
        
        // Remove old listeners and add new ones
        const newSaveBtn = saveBtn.cloneNode(true);
        const newCancelBtn = cancelBtn.cloneNode(true);
        saveBtn.parentNode.replaceChild(newSaveBtn, saveBtn);
        cancelBtn.parentNode.replaceChild(newCancelBtn, cancelBtn);
        
        newSaveBtn.addEventListener('click', save);
        newCancelBtn.addEventListener('click', cancel);
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                save();
            } else if (e.key === 'Escape') {
                cancel();
            }
        });
    }

    // Delete a node
    static deleteNode(node) {
        if (node && node.parentElement) {
            node.parentElement.removeChild(node);
        }
    }

    // Clear all nodes
    static clearAll() {
        this.nodesContainer.innerHTML = '';
        this.nodeCounter = 0;
    }

    // Get node by ID
    static getNodeById(id) {
        return document.getElementById(id);
    }

    // Get node position
    static getNodePosition(node) {
        return {
            x: parseFloat(node.style.left) || 0,
            y: parseFloat(node.style.top) || 0,
            width: node.offsetWidth,
            height: node.offsetHeight
        };
    }
}

// Make NodeManager globally available
window.NodeManager = NodeManager;

