import { PartnerUser, UserProfile } from '../types';

export interface RealtimeCallbacks {
  onConnectedToServer: (userId: string) => void;
  onDisconnectedFromServer: () => void;
  onWaitingInQueue: (position: number, totalOnline: number) => void;
  onMatchFound: (partner: PartnerUser, isInitiator: boolean) => void;
  onRemoteStream: (stream: MediaStream | null) => void;
  onChatMessage: (msg: { text: string; from: string; timestamp: string; gift?: any }) => void;
  onReaction: (emoji: string) => void;
  onGameAction: (payload: any) => void;
  onPartnerSkipped: () => void;
  onPartnerDisconnected: () => void;
  onServerStats: (stats: { onlineCount: number; waitingCount: number; inCallCount: number }) => void;
  onDirectRoomCreated?: (roomCode: string) => void;
  onDirectRoomError?: (error: string) => void;
}

const ICE_SERVERS: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
    { urls: 'stun:stun3.l.google.com:19302' },
    { urls: 'stun:stun4.l.google.com:19302' },
    { urls: 'stun:stun.cloudflare.com:3478' },
    { urls: 'stun:global.stun.twilio.com:3478' },
  ],
  iceCandidatePoolSize: 10,
};

class RealtimeWebRTCClient {
  private ws: WebSocket | null = null;
  private peerConnection: RTCPeerConnection | null = null;
  private localStream: MediaStream | null = null;
  private callbacks: RealtimeCallbacks | null = null;
  private currentUserId: string = '';
  private isConnecting: boolean = false;
  private pendingCandidates: RTCIceCandidateInit[] = [];
  private currentPartner: PartnerUser | null = null;
  private pingInterval: any = null;

  public init(callbacks: RealtimeCallbacks, localStream: MediaStream | null) {
    this.callbacks = callbacks;
    this.localStream = localStream;
    this.connectWebSocket();
  }

  public updateLocalStream(stream: MediaStream | null) {
    this.localStream = stream;
    if (this.peerConnection && stream) {
      const senders = this.peerConnection.getSenders();
      stream.getTracks().forEach((track) => {
        const sender = senders.find((s) => s.track && s.track.kind === track.kind);
        if (sender) {
          sender.replaceTrack(track).catch(console.warn);
        } else {
          try {
            this.peerConnection?.addTrack(track, stream);
          } catch (e) {}
        }
      });
    }
  }

  private connectWebSocket() {
    if (typeof window === 'undefined') return;
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }

    this.isConnecting = true;
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = window.location.host;
    const wsUrl = `${protocol}//${host}/ws`;

    try {
      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        this.isConnecting = false;
        console.log('[WebRTC Client] ✅ Connected to Realtime WebSocket Server:', wsUrl);
        // Start ping heartbeat
        clearInterval(this.pingInterval);
        this.pingInterval = setInterval(() => {
          this.sendWS({ type: 'ping' });
        }, 10000);
      };

      this.ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          this.handleServerMessage(msg);
        } catch (e) {
          console.warn('Error parsing WS message:', e);
        }
      };

      this.ws.onclose = () => {
        this.isConnecting = false;
        clearInterval(this.pingInterval);
        this.callbacks?.onDisconnectedFromServer();
        // Reconnect after 2 seconds
        setTimeout(() => {
          if (!this.ws || this.ws.readyState === WebSocket.CLOSED) {
            this.connectWebSocket();
          }
        }, 2000);
      };

      this.ws.onerror = (err) => {
        console.warn('WebSocket connection notice:', err);
        this.isConnecting = false;
      };
    } catch (e) {
      console.warn('Failed to initiate WebSocket:', e);
    }
  }

  private async handleServerMessage(msg: any) {
    switch (msg.type) {
      case 'registered': {
        this.currentUserId = msg.userId;
        this.callbacks?.onConnectedToServer(msg.userId);
        if (msg.onlineCount) {
          this.callbacks?.onServerStats({ onlineCount: msg.onlineCount, waitingCount: 0, inCallCount: 0 });
        }
        break;
      }

      case 'server_stats': {
        this.callbacks?.onServerStats({
          onlineCount: msg.onlineCount || 1,
          waitingCount: msg.waitingCount || 0,
          inCallCount: msg.inCallCount || 0,
        });
        break;
      }

      case 'waiting_in_queue': {
        this.callbacks?.onWaitingInQueue(msg.position, msg.totalOnline);
        break;
      }

      case 'direct_room_created': {
        this.callbacks?.onDirectRoomCreated?.(msg.roomCode);
        break;
      }

      case 'direct_room_error': {
        this.callbacks?.onDirectRoomError?.(msg.message);
        break;
      }

      case 'match_found': {
        this.currentPartner = msg.partner;
        const isInitiator = !!msg.initiator;
        this.callbacks?.onMatchFound(msg.partner, isInitiator);

        // Start WebRTC connection
        await this.setupPeerConnection(isInitiator);
        break;
      }

      case 'signal': {
        await this.handleSignalingData(msg.signalData);
        break;
      }

      case 'chat': {
        this.callbacks?.onChatMessage({
          text: msg.text,
          from: msg.from,
          timestamp: msg.timestamp || new Date().toLocaleTimeString(),
          gift: msg.gift,
        });
        break;
      }

      case 'reaction': {
        this.callbacks?.onReaction(msg.emoji);
        break;
      }

      case 'game_action': {
        this.callbacks?.onGameAction(msg.payload);
        break;
      }

      case 'partner_skipped': {
        this.closePeerConnection();
        this.callbacks?.onPartnerSkipped();
        break;
      }

      case 'partner_disconnected': {
        this.closePeerConnection();
        this.callbacks?.onPartnerDisconnected();
        break;
      }
    }
  }

  private async setupPeerConnection(isInitiator: boolean) {
    this.closePeerConnection();
    this.pendingCandidates = [];

    try {
      this.peerConnection = new RTCPeerConnection(ICE_SERVERS);

      // Add local stream tracks
      if (this.localStream) {
        this.localStream.getTracks().forEach((track) => {
          if (this.localStream && this.peerConnection) {
            this.peerConnection.addTrack(track, this.localStream);
          }
        });
      }

      // Handle remote incoming media stream
      this.peerConnection.ontrack = (event) => {
        if (event.streams && event.streams[0]) {
          this.callbacks?.onRemoteStream(event.streams[0]);
        } else {
          const inboundStream = new MediaStream([event.track]);
          this.callbacks?.onRemoteStream(inboundStream);
        }
      };

      // Send local ICE candidates to partner
      this.peerConnection.onicecandidate = (event) => {
        if (event.candidate) {
          this.sendWS({
            type: 'signal',
            signalData: {
              type: 'candidate',
              candidate: event.candidate.toJSON(),
            },
          });
        }
      };

      this.peerConnection.onconnectionstatechange = () => {
        if (this.peerConnection?.connectionState === 'disconnected' || this.peerConnection?.connectionState === 'failed') {
          console.warn('WebRTC peer connection state:', this.peerConnection.connectionState);
        }
      };

      if (isInitiator) {
        // Create Offer
        const offer = await this.peerConnection.createOffer({
          offerToReceiveAudio: true,
          offerToReceiveVideo: true,
        });
        await this.peerConnection.setLocalDescription(offer);

        this.sendWS({
          type: 'signal',
          signalData: {
            type: 'offer',
            sdp: offer,
          },
        });
      }
    } catch (err) {
      console.error('Error creating RTCPeerConnection:', err);
    }
  }

  private async handleSignalingData(data: any) {
    if (!data) return;

    try {
      if (data.type === 'offer') {
        if (!this.peerConnection) {
          await this.setupPeerConnection(false);
        }
        if (this.peerConnection) {
          await this.peerConnection.setRemoteDescription(new RTCSessionDescription(data.sdp));

          // Drain queued candidates
          while (this.pendingCandidates.length > 0) {
            const cand = this.pendingCandidates.shift();
            if (cand) {
              await this.peerConnection.addIceCandidate(new RTCIceCandidate(cand));
            }
          }

          const answer = await this.peerConnection.createAnswer();
          await this.peerConnection.setLocalDescription(answer);

          this.sendWS({
            type: 'signal',
            signalData: {
              type: 'answer',
              sdp: answer,
            },
          });
        }
      } else if (data.type === 'answer') {
        if (this.peerConnection) {
          await this.peerConnection.setRemoteDescription(new RTCSessionDescription(data.sdp));

          // Drain queued candidates
          while (this.pendingCandidates.length > 0) {
            const cand = this.pendingCandidates.shift();
            if (cand) {
              await this.peerConnection.addIceCandidate(new RTCIceCandidate(cand));
            }
          }
        }
      } else if (data.type === 'candidate' && data.candidate) {
        if (this.peerConnection && this.peerConnection.remoteDescription) {
          await this.peerConnection.addIceCandidate(new RTCIceCandidate(data.candidate));
        } else {
          this.pendingCandidates.push(data.candidate);
        }
      }
    } catch (err) {
      console.error('Signaling handling error:', err);
    }
  }

  public searchMatch(profile: UserProfile, matchMode: string, targetGender: string, targetCountry: string) {
    this.sendWS({
      type: 'find_match',
      profile: {
        id: profile.id,
        name: profile.name,
        avatar: profile.avatar,
        gender: profile.gender,
        country: profile.country,
        countryCode: profile.countryCode,
        city: 'الرياض',
        age: profile.age,
        bio: profile.bio,
        interests: profile.interests,
        level: profile.level,
        badges: profile.badges.map(b => b.title),
        trustScore: profile.trustScore,
        isVip: profile.isVip,
      },
      matchMode,
      targetGender,
      targetCountry,
    });
  }

  public createDirectRoom() {
    this.sendWS({ type: 'create_direct_room' });
  }

  public joinDirectRoom(roomCode: string) {
    this.sendWS({ type: 'join_direct_room', roomCode });
  }

  public sendChatMessage(text: string, gift?: any) {
    this.sendWS({
      type: 'chat',
      text,
      gift,
      timestamp: new Date().toLocaleTimeString(),
    });
  }

  public sendReaction(emoji: string) {
    this.sendWS({
      type: 'reaction',
      emoji,
    });
  }

  public sendGameAction(payload: any) {
    this.sendWS({
      type: 'game_action',
      payload,
    });
  }

  public skip() {
    this.closePeerConnection();
    this.sendWS({ type: 'skip' });
  }

  public stopSearch() {
    this.closePeerConnection();
    this.sendWS({ type: 'stop_search' });
  }

  public updateProfile(profile: Partial<UserProfile>) {
    this.sendWS({
      type: 'update_profile',
      profile,
    });
  }

  private closePeerConnection() {
    if (this.peerConnection) {
      this.peerConnection.ontrack = null;
      this.peerConnection.onicecandidate = null;
      this.peerConnection.close();
      this.peerConnection = null;
    }
    this.callbacks?.onRemoteStream(null);
    this.pendingCandidates = [];
    this.currentPartner = null;
  }

  private sendWS(payload: any) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      try {
        this.ws.send(JSON.stringify(payload));
      } catch (e) {
        console.warn('Failed to send WS message:', e);
      }
    } else {
      // If not connected, attempt reconnect and retry once
      this.connectWebSocket();
    }
  }

  public getUserId() {
    return this.currentUserId;
  }
}

export const realtimeClient = new RealtimeWebRTCClient();
