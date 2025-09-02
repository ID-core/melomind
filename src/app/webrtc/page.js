
"use client";
import React, { useEffect, useRef, useState } from 'react';
import io from 'socket.io-client';

const SIGNAL_SERVER_URL =
  process.env.NEXT_PUBLIC_SIGNAL_SERVER_URL ||
  (typeof window !== 'undefined' && window.location.hostname !== 'localhost'
  ? 'https://melomind-delta.vercel.app/' // <-- Deployed Socket.io server URL
    : 'http://localhost:8181/');

export default function WebRTCPage() {
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const [userName] = useState('User-' + Math.floor(Math.random() * 100000));
  const [socket, setSocket] = useState(null);
  const [offers, setOffers] = useState([]);
  const [peerConnection, setPeerConnection] = useState(null);
  const localStreamRef = useRef(null);

  useEffect(() => {
    const newSocket = io(SIGNAL_SERVER_URL, {
      auth: { userName, password: 'x' },
      transports: ['websocket'],
      secure: true,
    });
    setSocket(newSocket);
    return () => { newSocket.disconnect(); };
  }, [userName]);

  useEffect(() => {
    if (!socket) return;
    // Socket event listeners go here (port from socketListeners.js)
    socket.on('availableOffers', setOffers);
    socket.on('newOfferAwaiting', offers => setOffers(prev => [...prev, ...offers]));
    socket.on('answerResponse', async offerObj => { 
      if (peerConnection) {
        await peerConnection.setRemoteDescription(offerObj.answer); 
      }
    });
    socket.on('receivedIceCandidateFromServer', iceCandidate => {
      if (peerConnection) {
        peerConnection.addIceCandidate(iceCandidate);
      }
    });
    // ...other listeners as needed...

    // cleanup listeners
    return () => {
      socket.off('availableOffers');
      socket.off('newOfferAwaiting');
      socket.off('answerResponse');
      socket.off('receivedIceCandidateFromServer');
    };
  }, [socket, peerConnection]);

  async function fetchUserMedia() {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    localStreamRef.current = stream;
    if (localVideoRef.current) localVideoRef.current.srcObject = stream;
    return stream;
  }

  async function createPeerConnection(offerObj) {
    const pc = new RTCPeerConnection({
      iceServers: [
        { urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }
      ]
    });
    setPeerConnection(pc);
    const remoteStream = new MediaStream();
    if (remoteVideoRef.current) remoteVideoRef.current.srcObject = remoteStream;

    localStreamRef.current.getTracks().forEach(track => {
      pc.addTrack(track, localStreamRef.current);
    });

    pc.onicecandidate = e => {
      if (e.candidate) {
        socket.emit('sendIceCandidateToSignalingServer', {
          iceCandidate: e.candidate,
          iceUserName: userName,
          didIOffer: !offerObj,
        });
      }
    };

    pc.ontrack = e => {
      e.streams[0].getTracks().forEach(track => {
        remoteStream.addTrack(track);
      });
    };

    if (offerObj) {
      await pc.setRemoteDescription(offerObj.offer);
    }

    return pc;
  }

  async function handleCall() {
    await fetchUserMedia();
    const pc = await createPeerConnection();
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    socket.emit('newOffer', offer);
  }

  async function handleAnswerOffer(offerObj) {
    await fetchUserMedia();
    const pc = await createPeerConnection(offerObj);
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    offerObj.answer = answer;
    const offerIceCandidates = await socket.emitWithAck('newAnswer', offerObj);
    offerIceCandidates.forEach(c => pc.addIceCandidate(c));
  }

  // Add rendered UI
  return (
    <div>
      <h1>WebRTC Demo</h1>
      <button onClick={handleCall}>Call</button>
      <div>
        <video ref={localVideoRef} autoPlay playsInline muted style={{width:'320px'}} />
        <video ref={remoteVideoRef} autoPlay playsInline style={{width:'320px'}} />
      </div>
      <div>
        <h2>Incoming Offers:</h2>
        {offers.map((o, idx) => (
          <div key={idx}>
            {o.offererUserName}
            <button onClick={() => handleAnswerOffer(o)}>Answer</button>
          </div>
        ))}
      </div>
    </div>
  );
}
