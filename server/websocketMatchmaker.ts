import { WebSocket, WebSocketServer } from 'ws';
import type { Server as HttpServer } from 'http';

export interface UserMatchProfile {
  id: string;
  name: string;
  avatar: string;
  gender: 'male' | 'female';
  country: string;
  countryCode: string;
  city: string;
  age: number;
  bio: string;
  interests: string[];
  level: number;
  badges: string[];
  trustScore: number;
  isVip: boolean;
}

export interface ClientConnection {
  ws: WebSocket;
  userId: string;
  profile: UserMatchProfile;
  matchMode: string;
  targetGender: string;
  targetCountry: string;
  state: 'idle' | 'waiting' | 'in_call';
  roomId: string | null;
  partnerId: string | null;
  directRoomCode?: string | null;
  joinedAt: number;
  lastPing: number;
}

export function setupRealtimeWebSocketServer(httpServer: HttpServer) {
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  const clients = new Map<string, ClientConnection>();
  const waitingQueue: string[] = []; // userIds in queue
  const directRooms = new Map<string, string>(); // roomCode -> hostUserId

  function broadcastOnlineStats() {
    const totalOnline = clients.size;
    const waitingCount = waitingQueue.length;
    const inCallCount = Array.from(clients.values()).filter(c => c.state === 'in_call').length;

    const payload = JSON.stringify({
      type: 'server_stats',
      onlineCount: totalOnline,
      waitingCount,
      inCallCount,
      timestamp: Date.now(),
    });

    for (const client of clients.values()) {
      if (client.ws.readyState === WebSocket.OPEN) {
        try {
          client.ws.send(payload);
        } catch (e) {}
      }
    }
  }

  function removeFromQueue(userId: string) {
    const idx = waitingQueue.indexOf(userId);
    if (idx !== -1) {
      waitingQueue.splice(idx, 1);
    }
  }

  function pairTwoUsers(userAId: string, userBId: string) {
    const clientA = clients.get(userAId);
    const clientB = clients.get(userBId);

    if (!clientA || !clientB) return false;
    if (clientA.ws.readyState !== WebSocket.OPEN || clientB.ws.readyState !== WebSocket.OPEN) return false;

    removeFromQueue(userAId);
    removeFromQueue(userBId);

    const roomId = `call_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

    clientA.state = 'in_call';
    clientA.roomId = roomId;
    clientA.partnerId = userBId;

    clientB.state = 'in_call';
    clientB.roomId = roomId;
    clientB.partnerId = userAId;

    console.log(`[Matchmaker] 🤝 Paired Real User A (${userAId}) with Real User B (${userBId}) in Room (${roomId})`);

    // Send match_found to both
    // Client A is initiator (creates WebRTC offer), Client B receives offer & sends answer
    clientA.ws.send(JSON.stringify({
      type: 'match_found',
      roomId,
      initiator: true,
      partner: {
        ...clientB.profile,
        id: userBId,
        isRealPeer: true,
        videoType: 'stream',
      },
    }));

    clientB.ws.send(JSON.stringify({
      type: 'match_found',
      roomId,
      initiator: false,
      partner: {
        ...clientA.profile,
        id: userAId,
        isRealPeer: true,
        videoType: 'stream',
      },
    }));

    broadcastOnlineStats();
    return true;
  }

  function matchmake(requestingUserId: string) {
    const requester = clients.get(requestingUserId);
    if (!requester || requester.ws.readyState !== WebSocket.OPEN) return;

    // Remove if already in queue
    removeFromQueue(requestingUserId);

    // Look through waiting queue for compatible partner
    let matchedUserId: string | null = null;

    for (const waitingId of waitingQueue) {
      if (waitingId === requestingUserId) continue;
      const candidate = clients.get(waitingId);
      if (!candidate || candidate.ws.readyState !== WebSocket.OPEN || candidate.state !== 'waiting') {
        continue;
      }

      // Filter check (gender, country)
      const genderMatchA = requester.targetGender === 'all' || requester.targetGender === candidate.profile.gender;
      const genderMatchB = candidate.targetGender === 'all' || candidate.targetGender === requester.profile.gender;

      const countryMatchA = requester.targetCountry === 'all' || requester.targetCountry === candidate.profile.countryCode;
      const countryMatchB = candidate.targetCountry === 'all' || candidate.targetCountry === requester.profile.countryCode;

      if (genderMatchA && genderMatchB && countryMatchA && countryMatchB) {
        matchedUserId = waitingId;
        break;
      }
    }

    // If no exact filter match, match with any available waiting user to connect real people instantly
    if (!matchedUserId && waitingQueue.length > 0) {
      for (const waitingId of waitingQueue) {
        if (waitingId !== requestingUserId) {
          const candidate = clients.get(waitingId);
          if (candidate && candidate.ws.readyState === WebSocket.OPEN && candidate.state === 'waiting') {
            matchedUserId = waitingId;
            break;
          }
        }
      }
    }

    if (matchedUserId) {
      pairTwoUsers(matchedUserId, requestingUserId);
    } else {
      // Put in queue and notify
      requester.state = 'waiting';
      waitingQueue.push(requestingUserId);
      console.log(`[Matchmaker] ⏳ User (${requestingUserId}) added to waiting queue. Queue length: ${waitingQueue.length}`);
      requester.ws.send(JSON.stringify({
        type: 'waiting_in_queue',
        position: waitingQueue.length,
        totalOnline: clients.size,
      }));
      broadcastOnlineStats();
    }
  }

  function handleEndOrSkip(userId: string, isSkip: boolean) {
    const client = clients.get(userId);
    if (!client) return;

    const partnerId = client.partnerId;
    client.state = 'idle';
    client.roomId = null;
    client.partnerId = null;

    if (partnerId) {
      const partner = clients.get(partnerId);
      if (partner && partner.partnerId === userId) {
        partner.state = 'idle';
        partner.roomId = null;
        partner.partnerId = null;
        if (partner.ws.readyState === WebSocket.OPEN) {
          partner.ws.send(JSON.stringify({
            type: isSkip ? 'partner_skipped' : 'partner_disconnected',
            userId,
          }));
        }
      }
    }

    removeFromQueue(userId);
    broadcastOnlineStats();
  }

  wss.on('connection', (ws: WebSocket, req) => {
    // Generate a strictly unique ID per socket connection
    const currentUserId = `peer_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 8)}`;
    console.log(`[Matchmaker] ⚡ New WebSocket Connection: ${currentUserId} from ${req.socket.remoteAddress}`);

    // Default Profile
    const defaultProfile: UserMatchProfile = {
      id: currentUserId,
      name: 'مستخدم OmeTV',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&h=300&fit=crop',
      gender: 'male',
      country: 'المملكة العربية السعودية 🇸🇦',
      countryCode: 'SA',
      city: 'الرياض',
      age: 24,
      bio: 'متصل عبر خادم OmeTV الحقيقي 📡',
      interests: ['ألعاب', 'تعارف'],
      level: 1,
      badges: ['مستخدم حقيقي 🟢'],
      trustScore: 100,
      isVip: false,
    };

    const client: ClientConnection = {
      ws,
      userId: currentUserId,
      profile: defaultProfile,
      matchMode: 'classic',
      targetGender: 'all',
      targetCountry: 'all',
      state: 'idle',
      roomId: null,
      partnerId: null,
      joinedAt: Date.now(),
      lastPing: Date.now(),
    };

    clients.set(currentUserId, client);

    // Send Welcome & Assigned User ID
    ws.send(JSON.stringify({
      type: 'registered',
      userId: currentUserId,
      onlineCount: clients.size,
    }));

    broadcastOnlineStats();

    ws.on('message', (messageRaw: string) => {
      try {
        const msg = JSON.parse(messageRaw.toString());
        client.lastPing = Date.now();

        switch (msg.type) {
          case 'ping': {
            ws.send(JSON.stringify({ type: 'pong', timestamp: Date.now() }));
            break;
          }

          case 'update_profile': {
            if (msg.profile) {
              client.profile = {
                ...client.profile,
                ...msg.profile,
                id: client.userId, // ALWAYS keep unique socket userId
              };
            }
            break;
          }

          case 'find_match': {
            if (msg.profile) {
              client.profile = { 
                ...client.profile, 
                ...msg.profile, 
                id: client.userId // ALWAYS keep unique socket userId
              };
            }
            client.matchMode = msg.matchMode || 'classic';
            client.targetGender = msg.targetGender || 'all';
            client.targetCountry = msg.targetCountry || 'all';

            // If already in a call, disconnect previous partner first
            if (client.state === 'in_call') {
              handleEndOrSkip(client.userId, true);
            }

            matchmake(client.userId);
            break;
          }

          case 'create_direct_room': {
            // Generate a 6-digit room code for direct testing
            const code = Math.floor(100000 + Math.random() * 900000).toString();
            directRooms.set(code, client.userId);
            client.directRoomCode = code;
            client.state = 'waiting';
            removeFromQueue(client.userId);

            ws.send(JSON.stringify({
              type: 'direct_room_created',
              roomCode: code,
            }));
            break;
          }

          case 'join_direct_room': {
            const code = (msg.roomCode || '').trim();
            const hostUserId = directRooms.get(code);

            if (hostUserId && hostUserId !== client.userId && clients.has(hostUserId)) {
              directRooms.delete(code);
              pairTwoUsers(hostUserId, client.userId);
            } else {
              ws.send(JSON.stringify({
                type: 'direct_room_error',
                message: 'رمز الغرفة غير موجود أو انتهت صلاحيته أو المستخدم غير متصل.',
              }));
            }
            break;
          }

          case 'signal': {
            // WebRTC Signaling Forwarder (Offer, Answer, ICE Candidate)
            if (client.partnerId) {
              const partner = clients.get(client.partnerId);
              if (partner && partner.ws.readyState === WebSocket.OPEN) {
                partner.ws.send(JSON.stringify({
                  type: 'signal',
                  from: client.userId,
                  signalData: msg.signalData,
                }));
              }
            }
            break;
          }

          case 'chat': {
            if (client.partnerId) {
              const partner = clients.get(client.partnerId);
              if (partner && partner.ws.readyState === WebSocket.OPEN) {
                partner.ws.send(JSON.stringify({
                  type: 'chat',
                  from: client.userId,
                  text: msg.text,
                  timestamp: msg.timestamp || new Date().toISOString(),
                  gift: msg.gift,
                }));
              }
            }
            break;
          }

          case 'reaction': {
            if (client.partnerId) {
              const partner = clients.get(client.partnerId);
              if (partner && partner.ws.readyState === WebSocket.OPEN) {
                partner.ws.send(JSON.stringify({
                  type: 'reaction',
                  emoji: msg.emoji,
                  from: client.userId,
                }));
              }
            }
            break;
          }

          case 'game_action': {
            if (client.partnerId) {
              const partner = clients.get(client.partnerId);
              if (partner && partner.ws.readyState === WebSocket.OPEN) {
                partner.ws.send(JSON.stringify({
                  type: 'game_action',
                  payload: msg.payload,
                  from: client.userId,
                }));
              }
            }
            break;
          }

          case 'skip': {
            handleEndOrSkip(client.userId, true);
            break;
          }

          case 'stop_search': {
            removeFromQueue(client.userId);
            if (client.directRoomCode) {
              directRooms.delete(client.directRoomCode);
              client.directRoomCode = null;
            }
            client.state = 'idle';
            broadcastOnlineStats();
            break;
          }
        }
      } catch (err) {
        console.error('Error handling WebSocket message:', err);
      }
    });

    ws.on('close', () => {
      console.log(`[Matchmaker] 🔌 WebSocket Disconnected: ${client.userId}`);
      handleEndOrSkip(client.userId, false);
      removeFromQueue(client.userId);
      if (client.directRoomCode) {
        directRooms.delete(client.directRoomCode);
      }
      clients.delete(client.userId);
      broadcastOnlineStats();
    });

    ws.on('error', (err) => {
      console.warn('WebSocket error on client:', err?.message || err);
    });
  });

  // Heartbeat ping interval to clean dead connections
  const heartbeatInterval = setInterval(() => {
    const now = Date.now();
    for (const [userId, client] of clients.entries()) {
      if (client.ws.readyState !== WebSocket.OPEN) {
        handleEndOrSkip(userId, false);
        clients.delete(userId);
      } else if (now - client.lastPing > 45000) {
        // Ping timeout
        try {
          client.ws.ping();
        } catch (e) {}
      }
    }
  }, 15000);

  wss.on('close', () => {
    clearInterval(heartbeatInterval);
  });

  return wss;
}
