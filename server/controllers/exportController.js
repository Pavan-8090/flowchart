const { exportToPNG, exportToSVG, exportToPDF } = require('../services/exportService');
const Flowchart = require('../models/Flowchart');

// @desc    Export flowchart to PNG
// @route   GET /api/export/:id/png
// @access  Private
exports.exportPNG = async (req, res) => {
  try {
    const flowchart = await Flowchart.findById(req.params.id);
    
    if (!flowchart) {
      return res.status(404).json({
        success: false,
        message: 'Flowchart not found',
      });
    }

    const pngBuffer = await exportToPNG(flowchart.data);
    
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Content-Disposition', `attachment; filename="${flowchart.title}.png"`);
    res.send(pngBuffer);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Export flowchart to SVG
// @route   GET /api/export/:id/svg
// @access  Private
exports.exportSVG = async (req, res) => {
  try {
    const flowchart = await Flowchart.findById(req.params.id);
    
    if (!flowchart) {
      return res.status(404).json({
        success: false,
        message: 'Flowchart not found',
      });
    }

    const svg = exportToSVG(flowchart.data);
    
    res.setHeader('Content-Type', 'image/svg+xml');
    res.setHeader('Content-Disposition', `attachment; filename="${flowchart.title}.svg"`);
    res.send(svg);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Export flowchart to PDF
// @route   GET /api/export/:id/pdf
// @access  Private
exports.exportPDF = async (req, res) => {
  try {
    const flowchart = await Flowchart.findById(req.params.id);
    
    if (!flowchart) {
      return res.status(404).json({
        success: false,
        message: 'Flowchart not found',
      });
    }

    const pdfBuffer = await exportToPDF(flowchart.data);
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${flowchart.title}.pdf"`);
    res.send(pdfBuffer);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};






