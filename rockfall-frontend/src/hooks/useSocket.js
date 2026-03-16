import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { io } from 'socket.io-client';
import { addAlert } from '../redux/slices/alertSlice';
import { updateZoneRisk } from '../redux/slices/riskSlice';
import { setConnected } from '../redux/slices/socketSlice';
import { SOCKET_URL } from '../constants';

let socket = null;

const useSocket = (token) => {
  const dispatch = useDispatch();

  useEffect(() => {
    if (!token) return;

    socket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket'],
    });

    socket.on('connect', () => dispatch(setConnected(true)));
    socket.on('disconnect', () => dispatch(setConnected(false)));

    // Real-time alert from server
    socket.on('new_alert', (alert) => {
      dispatch(addAlert(alert));
    });

    // Real-time risk update from server
    socket.on('risk_update', (zone) => {
      dispatch(updateZoneRisk(zone));
    });

    return () => {
      socket.disconnect();
      dispatch(setConnected(false));
    };
  }, [token, dispatch]);
};

export default useSocket;