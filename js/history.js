// History Management Module
// Handles undo/redo functionality for the flowchart

class HistoryManager {
    static history = [];
    static currentIndex = -1;
    static maxHistorySize = 50;

    // Save current state to history
    static saveState(state) {
        // Remove any states after current index (when undoing and then making new changes)
        if (this.currentIndex < this.history.length - 1) {
            this.history = this.history.slice(0, this.currentIndex + 1);
        }
        
        // Add new state
        this.history.push(JSON.parse(JSON.stringify(state))); // Deep clone
        
        // Limit history size
        if (this.history.length > this.maxHistorySize) {
            this.history.shift();
        } else {
            this.currentIndex++;
        }
        
        this.updateUndoRedoButtons();
    }

    // Undo last action
    static undo() {
        if (this.currentIndex > 0) {
            this.currentIndex--;
            const state = this.history[this.currentIndex];
            if (window.FlowchartApp) {
                window.FlowchartApp.loadState(state);
                window.FlowchartApp.updateStatus('Undone');
            }
        } else {
            if (window.FlowchartApp) {
                window.FlowchartApp.updateStatus('Nothing to undo');
            }
        }
        this.updateUndoRedoButtons();
    }

    // Redo last undone action
    static redo() {
        if (this.currentIndex < this.history.length - 1) {
            this.currentIndex++;
            const state = this.history[this.currentIndex];
            if (window.FlowchartApp) {
                window.FlowchartApp.loadState(state);
                window.FlowchartApp.updateStatus('Redone');
            }
        } else {
            if (window.FlowchartApp) {
                window.FlowchartApp.updateStatus('Nothing to redo');
            }
        }
        this.updateUndoRedoButtons();
    }

    // Update undo/redo button states
    static updateUndoRedoButtons() {
        const undoBtn = document.getElementById('undoBtn');
        const redoBtn = document.getElementById('redoBtn');
        
        if (undoBtn) {
            undoBtn.disabled = this.currentIndex <= 0;
        }
        
        if (redoBtn) {
            redoBtn.disabled = this.currentIndex >= this.history.length - 1;
        }
    }

    // Clear history
    static clear() {
        this.history = [];
        this.currentIndex = -1;
        this.updateUndoRedoButtons();
    }

    // Get current state
    static getCurrentState() {
        if (this.currentIndex >= 0 && this.currentIndex < this.history.length) {
            return this.history[this.currentIndex];
        }
        return null;
    }
}

// Make HistoryManager globally available
window.HistoryManager = HistoryManager;






