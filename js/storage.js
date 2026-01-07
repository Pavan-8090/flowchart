// Storage Management Module
// Handles saving and loading flowcharts to/from localStorage and files

class StorageManager {
    static storageKey = 'flowchart_save';

    // Save flowchart to localStorage
    static save(state) {
        try {
            const data = JSON.stringify(state, null, 2);
            localStorage.setItem(this.storageKey, data);
            return true;
        } catch (error) {
            console.error('Error saving to localStorage:', error);
            return false;
        }
    }

    // Load flowchart from localStorage
    static load() {
        try {
            const data = localStorage.getItem(this.storageKey);
            if (data) {
                return JSON.parse(data);
            }
            return null;
        } catch (error) {
            console.error('Error loading from localStorage:', error);
            return null;
        }
    }

    // Export flowchart as JSON file
    static exportToFile(state, filename = 'flowchart.json') {
        try {
            const data = JSON.stringify(state, null, 2);
            const blob = new Blob([data], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            return true;
        } catch (error) {
            console.error('Error exporting file:', error);
            return false;
        }
    }

    // Import flowchart from JSON file
    static importFromFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const state = JSON.parse(e.target.result);
                    resolve(state);
                } catch (error) {
                    reject(new Error('Invalid JSON file: ' + error.message));
                }
            };
            reader.onerror = () => {
                reject(new Error('Error reading file'));
            };
            reader.readAsText(file);
        });
    }

    // Clear saved flowchart from localStorage
    static clear() {
        try {
            localStorage.removeItem(this.storageKey);
            return true;
        } catch (error) {
            console.error('Error clearing localStorage:', error);
            return false;
        }
    }
}

// Make StorageManager globally available
window.StorageManager = StorageManager;






