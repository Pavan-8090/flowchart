import React, { useState } from 'react';
import { useFlowchart } from '../../context/FlowchartContext';
import './SearchBar.css';

function SearchBar() {
  const [isOpen, setIsOpen] = useState(false);
  const { searchQuery, searchResults, setSearchQuery, nodes, selectNode, setStatus } = useFlowchart();

  const handleSearch = (e) => {
    setSearchQuery(e.target.value);
  };

  const handleResultClick = (nodeId) => {
    selectNode(nodeId);
    const node = nodes.find(n => n.id === nodeId);
    if (node) {
      // Scroll to node (simplified - would need canvas scroll)
      setStatus(`Found: ${node.text}`);
    }
    setIsOpen(false);
  };

  return (
    <div className="search-bar-container">
      <button
        className="search-toggle"
        onClick={() => setIsOpen(!isOpen)}
        title="Search (Ctrl+F)"
      >
        🔍 Search
      </button>
      {isOpen && (
        <div className="search-dropdown">
          <input
            type="text"
            className="search-input"
            placeholder="Search nodes..."
            value={searchQuery}
            onChange={handleSearch}
            autoFocus
          />
          {searchQuery && (
            <div className="search-results">
              {searchResults.length > 0 ? (
                searchResults.map(nodeId => {
                  const node = nodes.find(n => n.id === nodeId);
                  return node ? (
                    <div
                      key={nodeId}
                      className="search-result-item"
                      onClick={() => handleResultClick(nodeId)}
                    >
                      <span className="result-text">{node.text || 'Untitled'}</span>
                      <span className="result-type">{node.type}</span>
                    </div>
                  ) : null;
                })
              ) : (
                <div className="search-no-results">No results found</div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default SearchBar;






