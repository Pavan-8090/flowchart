const { createCanvas } = require('canvas');
const PDFDocument = require('pdfkit');
const sharp = require('sharp');

// Export to PNG
exports.exportToPNG = async (flowchartData, width = 1920, height = 1080) => {
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  // White background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);

  // Draw grid
  ctx.strokeStyle = '#e0e0e0';
  ctx.lineWidth = 1;
  const gridSize = 20;
  for (let x = 0; x < width; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y < height; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Draw connections
  if (flowchartData.connections) {
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 2;
    flowchartData.connections.forEach((conn) => {
      const fromNode = flowchartData.nodes.find((n) => n.id === conn.from);
      const toNode = flowchartData.nodes.find((n) => n.id === conn.to);
      if (fromNode && toNode) {
        ctx.beginPath();
        ctx.moveTo(fromNode.x + fromNode.width / 2, fromNode.y + fromNode.height / 2);
        ctx.lineTo(toNode.x + toNode.width / 2, toNode.y + toNode.height / 2);
        ctx.stroke();
      }
    });
  }

  // Draw nodes
  if (flowchartData.nodes) {
    flowchartData.nodes.forEach((node) => {
      ctx.fillStyle = node.color || '#3498db';
      ctx.fillRect(node.x, node.y, node.width, node.height);
      
      // Draw text
      ctx.fillStyle = '#ffffff';
      ctx.font = '14px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        node.text || '',
        node.x + node.width / 2,
        node.y + node.height / 2
      );
    });
  }

  return canvas.toBuffer('image/png');
};

// Export to SVG
exports.exportToSVG = (flowchartData, width = 1920, height = 1080) => {
  let svg = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">`;
  
  // Background
  svg += `<rect width="${width}" height="${height}" fill="#ffffff"/>`;
  
  // Grid
  const gridSize = 20;
  svg += `<g stroke="#e0e0e0" stroke-width="1">`;
  for (let x = 0; x < width; x += gridSize) {
    svg += `<line x1="${x}" y1="0" x2="${x}" y2="${height}"/>`;
  }
  for (let y = 0; y < height; y += gridSize) {
    svg += `<line x1="0" y1="${y}" x2="${width}" y2="${y}"/>`;
  }
  svg += `</g>`;
  
  // Connections
  if (flowchartData.connections) {
    svg += `<g stroke="#333" stroke-width="2" fill="none">`;
    flowchartData.connections.forEach((conn) => {
      const fromNode = flowchartData.nodes.find((n) => n.id === conn.from);
      const toNode = flowchartData.nodes.find((n) => n.id === conn.to);
      if (fromNode && toNode) {
        const x1 = fromNode.x + fromNode.width / 2;
        const y1 = fromNode.y + fromNode.height / 2;
        const x2 = toNode.x + toNode.width / 2;
        const y2 = toNode.y + toNode.height / 2;
        svg += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
      }
    });
    svg += `</g>`;
  }
  
  // Nodes
  if (flowchartData.nodes) {
    flowchartData.nodes.forEach((node) => {
      svg += `<rect x="${node.x}" y="${node.y}" width="${node.width}" height="${node.height}" fill="${node.color || '#3498db'}" stroke="#333" stroke-width="2"/>`;
      svg += `<text x="${node.x + node.width / 2}" y="${node.y + node.height / 2}" text-anchor="middle" dominant-baseline="middle" fill="#ffffff" font-family="Arial" font-size="14">${node.text || ''}</text>`;
    });
  }
  
  svg += `</svg>`;
  return svg;
};

// Export to PDF
exports.exportToPDF = async (flowchartData, width = 1920, height = 1080) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: [width, height] });
    const chunks = [];

    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    // Background
    doc.rect(0, 0, width, height).fill('#ffffff');

    // Draw nodes
    if (flowchartData.nodes) {
      flowchartData.nodes.forEach((node) => {
        doc.rect(node.x, node.y, node.width, node.height)
          .fill(node.color || '#3498db');
        doc.fontSize(14)
          .fillColor('#ffffff')
          .text(node.text || '', node.x, node.y + node.height / 2 - 7, {
            width: node.width,
            align: 'center',
          });
      });
    }

    // Draw connections
    if (flowchartData.connections) {
      doc.strokeColor('#333').lineWidth(2);
      flowchartData.connections.forEach((conn) => {
        const fromNode = flowchartData.nodes.find((n) => n.id === conn.from);
        const toNode = flowchartData.nodes.find((n) => n.id === conn.to);
        if (fromNode && toNode) {
          doc.moveTo(
            fromNode.x + fromNode.width / 2,
            fromNode.y + fromNode.height / 2
          )
            .lineTo(
              toNode.x + toNode.width / 2,
              toNode.y + toNode.height / 2
            )
            .stroke();
        }
      });
    }

    doc.end();
  });
};






