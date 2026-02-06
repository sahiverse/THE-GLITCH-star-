export type GamePhase = 'ROOM' | 'READY_CHECK' | 'VOTE_CATEGORY' | 'VOTE_TOPIC' | 'GAME_ACTIVE';

export interface Player {
    id: string;          // Socket ID
    username: string;
    isHost: boolean;
    isReady: boolean;    // For the Ready phase
    votedFor?: string;   // Stores their current vote (Category or Topic)
}

export interface RoomState {
    code: string;        // The 4-letter code
    name: string;        // The unique room name
    phase: GamePhase;
    players: Player[];
    votes: Record<string, number>; // { "arrays": 2, "trees": 1 }
    settings: {
        category: 'SOURCE' | 'README' | null;
        topic: string | null;
    };
}