const axios = require('axios');
const Zone = require('../models/mongodb/Zone');
const RiskAssessment = require('../models/mongodb/RiskAssessment');
const Alert = require('../models/mongodb/Alert');
const User = require('../models/sql/User');
const { broadcastRiskUpdate, broadcastAlert } = require('./socket.service');

const ML_API_URL = process.env.ML_MODEL_API_URL;

// Map ML model confidence to risk level
const mapConfidenceToRiskLevel = (confidence) => {
  if (confidence >= 99.5) return 'critical';
  if (confidence >= 95) return 'high';
  if (confidence >= 85) return 'moderate';
  return 'low';
};

let cachedZones = [];

// Map ML location to existing zone (simple proximity matching)
const findNearestZone = async (location_x, location_z) => {

  // For now, we'll use a simple mapping based on coordinates
  // In production, you'd want proper geospatial queries
  
  const zones = await Zone.find();
  cachedZones = zones;
  
  if (!zones.length) {
    console.warn('No zones found in database');
    return null;
  }

  // Simple heuristic: map to zones based on x/z coordinates
  // You can adjust this logic based on your actual mine layout
  if (location_x < -0.2 && location_z < -0.1) {
    return zones.find(z => z.zoneName.includes('Zone B')) || zones[0];
  } else if (location_x < 0 && location_z >= -0.1) {
    return zones.find(z => z.zoneName.includes('Zone A')) || zones[0];
  } else if (location_x >= 0 && location_z < 0) {
    return zones.find(z => z.zoneName.includes('Zone C')) || zones[0];
  } else {
    return zones.find(z => z.zoneName.includes('Zone D')) || zones[0];
  }
};

// Process ML model prediction data
const processMLPrediction = async (prediction) => {
  try {
    const {
      timestamp,
      status,
      confidence,
      location_x,
      location_z,
      est_width,
      est_length,
      lidar_hits,
    } = prediction;

    // Only process HAZARD status
    if (status !== 'HAZARD') {
      return null;
    }

    // Find the nearest zone
    const zone = await findNearestZone(location_x, location_z);
    if (!zone) {
      console.warn('Could not map prediction to any zone');
      return null;
    }

    const riskLevel = mapConfidenceToRiskLevel(confidence);

    // Create risk assessment
    const riskAssessment = await RiskAssessment.create({
      zoneId: zone._id,
      riskLevel,
      confidenceScore: confidence / 100, // Convert percentage to 0-1
      contributingSensors: [], 
      modelVersion: 'ML-v1.0',
      detectionDetails: {
        lidarScore: confidence / 100,
        seismicScore: 0, // Not available from this model
        fusionWeights: { lidar: 1.0, seismic: 0 },
        rawPredictions: {
          location_x,
          location_z,
          est_width,
          est_length,
          lidar_hits,
        },
      },
    });

    // Broadcast risk update via WebSocket
    broadcastRiskUpdate({
      _id: zone._id,
      zoneName: zone.zoneName,
      riskLevel,
      confidenceScore: confidence / 100,
    });

    // Generate alert if risk is high or critical
    if (riskLevel === 'high' || riskLevel === 'critical') {
      await generateAlert(zone, riskAssessment, riskLevel, confidence);
    }

    return riskAssessment;
  } catch (error) {
    console.error('Error processing ML prediction:', error);
    return null;
  }
};

// Generate alert from risk assessment
const generateAlert = async (zone, riskAssessment, riskLevel, confidence) => {
  try {
    
    const targets = await User.findAll({
      where: {  role: ['miner', 'planner', 'administrator'], active: true },
      attributes: ['id'],
    });

   const targetUserIds = targets.map((u) => String(u.id));

    if (targetUserIds.length === 0) {
      console.warn('No active targets to alert');
      return;
    }

    const alertLevel = riskLevel === 'critical' ? 'critical' : 'danger';
    
    const alertMessage = 
      riskLevel === 'critical'
        ? `🚨 CRITICAL HAZARD detected in ${zone.zoneName}! Confidence: ${confidence.toFixed(2)}%. EVACUATE IMMEDIATELY and contact supervisor.`
        : `⚠️ HIGH RISK detected in ${zone.zoneName}. Confidence: ${confidence.toFixed(2)}%. Exercise extreme caution and avoid the area.`;

    const alert = await Alert.create({
      triggeredByAssessmentId: riskAssessment._id,
      alertLevel,
      affectedZoneIds: [zone._id],
      targetUserIds,
      alertMessage,
      generatedAt: new Date(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
      acknowledgments: [],
      deliveryStatus: { websocket: [], email: [], failed: [] },
    });

    // Broadcast alert via WebSocket
    const delivered = broadcastAlert(alert.toObject());
    alert.deliveryStatus.websocket = delivered;
    await alert.save();

    console.log(`✅ Alert generated for ${zone.zoneName} - ${riskLevel} risk`);
  } catch (error) {
    console.error('Error generating alert:', error);
  }
};

// Fetch predictions from ML model API
const fetchMLPredictions = async () => {
  try {
    console.log('📡 Fetching predictions from ML model...');
    
    const response = await axios.get(ML_API_URL, {
      timeout: 10000, // 10 second timeout
    });

    const predictions = response.data;

    if (!Array.isArray(predictions)) {
      console.error('ML API did not return an array');
      return;
    }

    console.log(`📊 Received ${predictions.length} predictions from ML model`);

    // Process each prediction
    let processed = 0;
    for (const prediction of predictions) {
      const result = await processMLPrediction(prediction);
      if (result) processed++;
    }

    console.log(`✅ Processed ${processed} hazard predictions`);
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      console.warn('⚠️  ML Model API not available at', ML_API_URL);
    } else {
      console.error('❌ Error fetching ML predictions:', error.message);
    }
  }
};

// Start periodic polling of ML model
const startMLPolling = () => {
  const interval = parseInt(process.env.ML_MODEL_POLLING_INTERVAL) || 30000;
  
  console.log(`\n🤖 Starting ML Model polling every ${interval / 1000} seconds`);
  console.log(`📍 ML Model API: ${ML_API_URL}\n`);

  // Fetch immediately on start
  fetchMLPredictions();

  // Then poll at regular intervals
  setInterval(fetchMLPredictions, interval);
};

module.exports = {
  fetchMLPredictions,
  startMLPolling,
  processMLPrediction,
  getZones: () => cachedZones,
};