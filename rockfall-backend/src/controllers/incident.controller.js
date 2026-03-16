const Incident = require('../models/mongodb/Incident');

// Get all incidents
exports.getAllIncidents = async (req, res, next) => {
  try {
    const { incidentType, severity, resolved, startDate, endDate } = req.query;

    const filter = {};
    if (incidentType) filter.incidentType = incidentType;
    if (severity) filter.severity = severity;
    if (resolved !== undefined) filter.resolved = resolved === 'true';
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    const incidents = await Incident.find(filter)
      .sort({ createdAt: -1 })
      .limit(100);

    res.json({ incidents });
  } catch (error) {
    next(error);
  }
};

// Get incident by ID
exports.getIncidentById = async (req, res, next) => {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      return res.status(404).json({ message: 'Incident not found' });
    }

    res.json({ incident });
  } catch (error) {
    next(error);
  }
};

// Create incident
exports.createIncident = async (req, res, next) => {
  try {
    const {
      location,
      incidentType,
      severity,
      description,
      investigationNotes,
      relatedAlertIds,
    } = req.body;

    const incident = await Incident.create({
      location,
      incidentType,
      severity,
      description,
      investigationNotes,
      relatedAlertIds,
      reportedBy: req.user.id,
    });

    res.status(201).json({ message: 'Incident reported', incident });
  } catch (error) {
    next(error);
  }
};

// Update incident
exports.updateIncident = async (req, res, next) => {
  try {
    const incident = await Incident.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!incident) {
      return res.status(404).json({ message: 'Incident not found' });
    }

    res.json({ message: 'Incident updated', incident });
  } catch (error) {
    next(error);
  }
};