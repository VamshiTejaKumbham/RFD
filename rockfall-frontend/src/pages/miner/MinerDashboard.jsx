import { useEffect, useState, useRef, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import RiskMap from '../../components/map/RiskMap';
import AlertBanner from '../../components/common/AlertBanner';
import AIAssistant from '../../components/chatbot/AIAssistant';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { setZones } from '../../redux/slices/riskSlice';
import { setAlerts } from '../../redux/slices/alertSlice';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import {
  Bot,
  X,
  AlertTriangle,
  Clock,
  Map,
  CheckCircle,
  Calendar,
  X as CloseIcon,
  Volume2,
  VolumeX,
} from 'lucide-react';

const MinerDashboard = () => {
  const dispatch = useDispatch();

  // Use refs for audio internals — never stale inside callbacks
  const sirenIntervalRef = useRef(null); // holds the setTimeout id
  const audioContextRef = useRef(null);
  const sirenActiveRef = useRef(false); // source of truth for siren running state

  const [aiOpen, setAiOpen] = useState(false);
  const [assignments, setAssignments] = useState([]);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [activeAlert, setActiveAlert] = useState(null);
  const [sirenOn, setSirenOn] = useState(false); // UI display only
  const [manualSirenMuted, setManualSirenMuted] = useState(false);
  const [dismissedOverlayAlertId, setDismissedOverlayAlertId] = useState(null);
  // Track per-alert: { id -> { played: bool, lastConfidence: number } }
  const alertSirenStateRef = useRef({});

  const alerts = useSelector((state) => state.alerts.alerts).slice(0, 3);
  const zones = useSelector((state) => state.risk.zones);
  const lastUpdated = useSelector((state) => state.risk.lastUpdated);
  const loading = useSelector((state) => state.risk.loading);

  // ─── Data fetch ────────────────────────────────────────────────────────────
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [zonesRes, alertsRes, assignmentsRes] = await Promise.all([
          api.get('/zones'),
          api.get('/alerts/my'),
          api.get('/work-assignments/my'),
        ]);
        dispatch(setZones(zonesRes.data.zones || []));
        dispatch(setAlerts(alertsRes.data.alerts || []));
        setAssignments(assignmentsRes.data.assignments || []);
      } catch {
        toast.error('Failed to load dashboard data');
      }
    };
    fetchData();
  }, [dispatch]);

  // ─── AudioContext init ──────────────────────────────────────────────────────
  const initAudioContext = useCallback(async () => {
    if (!audioContextRef.current) {
      try {
        audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      } catch (err) {
        console.warn('Could not create AudioContext:', err);
        return false;
      }
    }
    if (audioContextRef.current.state === 'suspended') {
      try {
        await audioContextRef.current.resume();
      } catch (err) {
        console.warn('Could not resume AudioContext:', err);
        return false;
      }
    }
    return audioContextRef.current.state === 'running';
  }, []);

  // Resume AudioContext on any user gesture (required by browsers)
  useEffect(() => {
    const handleUserInteraction = async () => {
      if (audioContextRef.current?.state === 'suspended') {
        try {
          await audioContextRef.current.resume();
        } catch {}
      }
    };
    document.addEventListener('click', handleUserInteraction);
    document.addEventListener('touchstart', handleUserInteraction);
    document.addEventListener('keydown', handleUserInteraction);
    return () => {
      document.removeEventListener('click', handleUserInteraction);
      document.removeEventListener('touchstart', handleUserInteraction);
      document.removeEventListener('keydown', handleUserInteraction);
    };
  }, []);

  // ─── Siren ──────────────────────────────────────────────────────────────────
  const stopSiren = useCallback(() => {
    sirenActiveRef.current = false;
    if (sirenIntervalRef.current) {
      clearTimeout(sirenIntervalRef.current);
      sirenIntervalRef.current = null;
    }
    setSirenOn(false);
  }, []);

  const playTone = useCallback((audioContext, frequency, startTime, duration) => {
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.connect(gain);
    gain.connect(audioContext.destination);
    osc.type = 'square';
    osc.frequency.setValueAtTime(frequency, startTime);
    gain.gain.setValueAtTime(0.3, startTime);
    gain.gain.exponentialRampToValueAtTime(0.01, startTime + duration);
    osc.start(startTime);
    osc.stop(startTime + duration);
  }, []);

  const playSirenCycle = useCallback(() => {
    // Guard against stale calls — always read from ref, never from closure state
    if (!sirenActiveRef.current || !audioContextRef.current) return;

    const ctx = audioContextRef.current;
    if (ctx.state !== 'running') return;

    const t = ctx.currentTime;
    playTone(ctx, 1100, t, 0.3);
    playTone(ctx, 700, t + 0.3, 0.2);
    playTone(ctx, 1100, t + 0.5, 0.2);

    // Schedule next cycle only if still active
    sirenIntervalRef.current = setTimeout(() => {
      if (sirenActiveRef.current) playSirenCycle();
    }, 1000);
  }, [playTone]);

  const startSiren = useCallback(async () => {
    if (sirenActiveRef.current) return; // already running

    const ready = await initAudioContext();
    if (!ready) {
      console.warn('Audio not ready — siren cannot play');
      return;
    }

    sirenActiveRef.current = true;
    setSirenOn(true);
    playSirenCycle();
  }, [initAudioContext, playSirenCycle]);

  // ─── Alert → siren logic ────────────────────────────────────────────────────
  useEffect(() => {
    const criticalAlert = alerts.find(
      (a) => (a.alertLevel === 'critical' || a.alertLevel === 'danger') && !a.acknowledged,
    );
    const anyCritical = alerts.find(
      (a) => a.alertLevel === 'critical' || a.alertLevel === 'danger',
    );

    if (criticalAlert) {
      setActiveAlert(criticalAlert);

      if (manualSirenMuted) {
        stopSiren();
        return;
      }

      const id = criticalAlert._id;
      const prev = alertSirenStateRef.current[id];

      // Extract confidence from alert message e.g. "Confidence: 91.50%"
      const confidenceMatch = criticalAlert.alertMessage?.match(/Confidence:\s*([\d.]+)%/);
      const currentConfidence = confidenceMatch ? parseFloat(confidenceMatch[1]) : 0;

      const isNewAlert = !prev;
      // Backend sets confidenceEscalated; fall back to local confidence comparison
      const escalated =
        criticalAlert.confidenceEscalated || (prev && currentConfidence > prev.lastConfidence);

      if (isNewAlert || escalated) {
        alertSirenStateRef.current[id] = { lastConfidence: currentConfidence };
        // Stop any running cycle first, then restart fresh
        stopSiren();
        // Small delay so stopSiren clears refs before startSiren checks them
        setTimeout(() => startSiren(), 50);
      }
      // If neither new nor escalated: leave siren in its current state (don't restart, don't stop)
    } else if (anyCritical) {
      // Alert exists but is acknowledged — show overlay, silence siren
      setActiveAlert(anyCritical);
      stopSiren();
    } else {
      // No critical alerts at all — full reset
      setActiveAlert(null);
      setManualSirenMuted(false);
      setDismissedOverlayAlertId(null);
      alertSirenStateRef.current = {};
      stopSiren();
    }
  }, [alerts, manualSirenMuted, stopSiren, startSiren]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopSiren();
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close();
      }
    };
  }, [stopSiren]);

  // ─── Derived values ─────────────────────────────────────────────────────────
  const highRiskCount = zones.filter(
    (z) => z.riskLevel === 'high' || z.riskLevel === 'critical',
  ).length;

  if (loading) return <LoadingSpinner message="Loading dashboard..." />;

  // ─── Render ─────────────────────────────────────────────────────────────────
  return (
    <div style={{ display: 'flex', gap: '1rem', height: 'calc(100vh - 7.5rem)' }}>
      {/* ── Critical Alert Overlay ─────────────────────────────────────────── */}
      {activeAlert && activeAlert._id !== dismissedOverlayAlertId && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(255,0,0,0.1)',
            zIndex: 200,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backdropFilter: 'blur(2px)',
            animation: 'pulse 1s infinite',
          }}
          onClick={() => {
            setDismissedOverlayAlertId(activeAlert._id);
            setManualSirenMuted(true);
            stopSiren();
          }}
        >
          <style>{`
            @keyframes pulse {
              0%, 100% { background: rgba(255,0,0,0.05); }
              50%       { background: rgba(255,0,0,0.15); }
            }
            @keyframes blink {
              0%, 50%, 100% { opacity: 1; }
              25%, 75%      { opacity: 0.3; }
            }
          `}</style>
          <div
            className="panel"
            style={{
              maxWidth: 600,
              padding: '2rem',
              textAlign: 'center',
              border: '2px solid var(--red)',
              background: 'rgba(255,0,0,0.05)',
              position: 'relative',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ marginBottom: '1.5rem', animation: 'blink 0.5s infinite' }}>
              <AlertTriangle size={60} style={{ color: 'var(--red)', margin: '0 auto' }} />
            </div>
            <h2
              style={{
                fontFamily: 'var(--font-head)',
                fontSize: '1.8rem',
                color: 'var(--red)',
                margin: '1rem 0',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
              }}
            >
              {activeAlert.alertLevel === 'critical' ? '🚨 CRITICAL HAZARD' : '⚠️ HIGH RISK ALERT'}
            </h2>
            <p
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '1rem',
                color: 'var(--text-primary)',
                margin: '1.5rem 0',
                lineHeight: 1.6,
              }}
            >
              {activeAlert.alertMessage}
            </p>

            <div
              style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '2rem' }}
            >
              <button
                onClick={() => {
                  if (activeAlert?.acknowledged) return;
                  if (sirenOn) {
                    setManualSirenMuted(true);
                    stopSiren();
                  } else {
                    setManualSirenMuted(false);
                    startSiren();
                  }
                }}
                className="btn-cyber"
                disabled={activeAlert.acknowledged}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  background: sirenOn ? 'var(--red)' : 'var(--text-muted)',
                  opacity: activeAlert.acknowledged ? 0.5 : 1,
                  cursor: activeAlert.acknowledged ? 'not-allowed' : 'pointer',
                }}
              >
                {sirenOn ? (
                  <>
                    <Volume2 size={16} /> SIREN ON
                  </>
                ) : (
                  <>
                    <VolumeX size={16} /> SIREN OFF
                  </>
                )}
              </button>
            </div>

            <p
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.72rem',
                color: 'var(--text-muted)',
                marginTop: '1.5rem',
              }}
            >
              {activeAlert.acknowledged
                ? 'Alert acknowledged. Visual warning will remain until area is safe.'
                : 'This alert will remain until the area is declared safe.'}
            </p>
          </div>
        </div>
      )}

      {/* ── Left Panel ────────────────────────────────────────────────────────── */}
      <div
        style={{
          width: 260,
          flexShrink: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem',
        }}
      >
        <div className="panel" style={{ padding: '1rem 1.1rem' }}>
          <div
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}
          >
            <AlertTriangle size={12} style={{ color: 'var(--red)' }} />
            <span className="cyber-label">High Risk Zones</span>
          </div>
          <p
            className={`stat-number ${highRiskCount > 0 ? 'stat-number-red' : 'stat-number-green'}`}
          >
            {highRiskCount}
          </p>
        </div>

        <div className="panel" style={{ padding: '1rem 1.1rem' }}>
          <div
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}
          >
            <Map size={12} style={{ color: 'var(--cyan)' }} />
            <span className="cyber-label">Active Zones</span>
          </div>
          <p className="stat-number">{zones.length}</p>
        </div>

        <div className="panel" style={{ padding: '1rem 1.1rem' }}>
          <div
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}
          >
            <Clock size={12} style={{ color: 'var(--text-muted)' }} />
            <span className="cyber-label">Last Updated</span>
          </div>
          <p
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.75rem',
              color: 'var(--text-secondary)',
            }}
          >
            {lastUpdated ? new Date(lastUpdated).toLocaleTimeString() : 'N/A'}
          </p>
        </div>

        {/* Recent Alerts */}
        <div className="panel" style={{ flex: 1, overflow: 'auto', padding: '1rem' }}>
          <p className="cyber-label" style={{ marginBottom: '0.75rem' }}>
            Recent Alerts
          </p>
          {alerts.length === 0 ? (
            <p
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.68rem',
                color: 'var(--text-muted)',
              }}
            >
              NO ACTIVE ALERTS
            </p>
          ) : (
            alerts.map((a) => <AlertBanner key={a._id} alert={a} />)
          )}
        </div>

        {/* My Assignments */}
        <div className="panel" style={{ flex: 1, overflow: 'auto', padding: '1rem' }}>
          <p className="cyber-label" style={{ marginBottom: '0.75rem' }}>
            My Assignments
          </p>
          {assignments.length === 0 ? (
            <p
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.68rem',
                color: 'var(--text-muted)',
              }}
            >
              NO ASSIGNMENTS
            </p>
          ) : (
            assignments.slice(0, 3).map((assignment) => (
              <div
                key={assignment._id}
                style={{
                  padding: '0.5rem',
                  marginBottom: '0.5rem',
                  border: '1px solid rgba(0,229,255,0.1)',
                  borderRadius: 4,
                  background: 'rgba(0,229,255,0.05)',
                  cursor: 'pointer',
                }}
                onClick={() => setSelectedAssignment(assignment)}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    marginBottom: '0.25rem',
                  }}
                >
                  <Calendar size={12} style={{ color: 'var(--cyan)' }} />
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.7rem',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {new Date(assignment.scheduledStart).toLocaleDateString('en-IN', {
                      timeZone: 'Asia/Kolkata',
                    })}
                  </span>
                </div>
                <p
                  style={{
                    fontFamily: 'var(--font-head)',
                    fontSize: '0.8rem',
                    color: 'var(--text-primary)',
                    margin: '0.25rem 0',
                  }}
                >
                  {assignment.workType}
                </p>
                <div
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
                >
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.65rem',
                      color: 'var(--text-muted)',
                    }}
                  >
                    Zone: {assignment.zoneId?.zoneName || 'Unknown'}
                  </span>
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.65rem',
                      color:
                        assignment.status === 'completed'
                          ? 'var(--green)'
                          : assignment.status === 'in_progress'
                            ? 'var(--amber)'
                            : 'var(--text-muted)',
                    }}
                  >
                    {assignment.status.toUpperCase()}
                  </span>
                </div>
                {assignment.assignedUsers?.length > 0 && (
                  <p
                    style={{
                      marginTop: '0.45rem',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.7rem',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    Assigned: {assignment.assignedUsers.map((u) => u.fullName).join(', ')}
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* ── Map ───────────────────────────────────────────────────────────────── */}
      <div className="panel" style={{ flex: 1, overflow: 'hidden', padding: 0 }}>
        <RiskMap />
      </div>

      {/* ── AI Button ─────────────────────────────────────────────────────────── */}
      <button
        onClick={() => setAiOpen((prev) => !prev)}
        className="btn-cyber"
        style={{
          position: 'fixed',
          bottom: '1.5rem',
          right: '1.5rem',
          zIndex: 50,
          borderRadius: 50,
          padding: '0.65rem 1rem',
          gap: '0.4rem',
          boxShadow: aiOpen ? 'none' : '0 0 20px rgba(0,229,255,0.3)',
        }}
      >
        {aiOpen ? (
          <X size={16} />
        ) : (
          <>
            <Bot size={16} />
            <span>AI ASSISTANT</span>
          </>
        )}
      </button>

      {/* ── AI Panel ──────────────────────────────────────────────────────────── */}
      <div
        style={{
          position: 'fixed',
          bottom: '4.5rem',
          right: '1.5rem',
          zIndex: 40,
          width: 320,
          height: 460,
          transition: 'all 0.3s ease',
          opacity: aiOpen ? 1 : 0,
          transform: aiOpen ? 'translateY(0)' : 'translateY(16px)',
          pointerEvents: aiOpen ? 'auto' : 'none',
        }}
      >
        <AIAssistant />
      </div>

      {/* ── Assignment Detail Overlay ─────────────────────────────────────────── */}
      {selectedAssignment && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.8)',
            zIndex: 100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem',
          }}
          onClick={() => setSelectedAssignment(null)}
        >
          <div
            className="panel"
            style={{ maxWidth: 500, width: '100%', padding: '1.5rem', position: 'relative' }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedAssignment(null)}
              style={{
                position: 'absolute',
                top: '1rem',
                right: '1rem',
                background: 'transparent',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                padding: '0.25rem',
              }}
            >
              <CloseIcon size={20} />
            </button>
            <h2
              style={{
                fontFamily: 'var(--font-head)',
                fontSize: '1.2rem',
                color: 'var(--text-primary)',
                marginBottom: '1rem',
              }}
            >
              Work Assignment Details
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label className="cyber-label">Work Type</label>
                <p
                  style={{ fontFamily: 'var(--font-head)', fontSize: '1rem', margin: '0.25rem 0' }}
                >
                  {selectedAssignment.workType}
                </p>
              </div>
              <div>
                <label className="cyber-label">Zone</label>
                <p
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.8rem',
                    margin: '0.25rem 0',
                  }}
                >
                  {selectedAssignment.zoneId?.zoneName || 'Unknown'} (
                  {selectedAssignment.zoneId?.zoneType || 'N/A'})
                </p>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label className="cyber-label">Start Time</label>
                  <p
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.8rem',
                      margin: '0.25rem 0',
                    }}
                  >
                    {new Date(selectedAssignment.scheduledStart).toLocaleString('en-IN', {
                      timeZone: 'Asia/Kolkata',
                    })}
                  </p>
                </div>
                <div>
                  <label className="cyber-label">End Time</label>
                  <p
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.8rem',
                      margin: '0.25rem 0',
                    }}
                  >
                    {new Date(selectedAssignment.scheduledEnd).toLocaleString('en-IN', {
                      timeZone: 'Asia/Kolkata',
                    })}
                  </p>
                </div>
              </div>
              <div>
                <label className="cyber-label">Assigned Users</label>
                <p
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.8rem',
                    margin: '0.25rem 0',
                  }}
                >
                  {selectedAssignment.assignedUsers?.length > 0
                    ? selectedAssignment.assignedUsers.map((u) => u.fullName).join(', ')
                    : `${selectedAssignment.assignedUserIds?.length || 0} user(s)`}
                </p>
              </div>
              <div>
                <label className="cyber-label">Required Equipment</label>
                <p
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.8rem',
                    margin: '0.25rem 0',
                  }}
                >
                  {selectedAssignment.requiredEquipment?.join(', ') || 'None'}
                </p>
              </div>
              <div>
                <label className="cyber-label">Status</label>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.7rem',
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    color:
                      selectedAssignment.status === 'completed'
                        ? 'var(--green)'
                        : selectedAssignment.status === 'in_progress'
                          ? '#ffc800'
                          : 'var(--text-muted)',
                    background:
                      selectedAssignment.status === 'completed'
                        ? 'rgba(0,255,136,0.1)'
                        : selectedAssignment.status === 'in_progress'
                          ? 'rgba(255,200,0,0.1)'
                          : 'rgba(255,255,255,0.05)',
                    border: `1px solid ${
                      selectedAssignment.status === 'completed'
                        ? 'rgba(0,255,136,0.25)'
                        : selectedAssignment.status === 'in_progress'
                          ? 'rgba(255,200,0,0.25)'
                          : 'rgba(255,255,255,0.1)'
                    }`,
                    borderRadius: 4,
                    padding: '0.25rem 0.5rem',
                    marginTop: '0.25rem',
                    display: 'inline-block',
                  }}
                >
                  {selectedAssignment.status.replace('_', ' ')}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MinerDashboard;
