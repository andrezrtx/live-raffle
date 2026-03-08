import { v4 as uuidv4 } from 'uuid';

const ADJECTIVES = ['Neon', 'Pixel', 'Cyber', 'Quantum', 'Turbo', 'Hyper', 'Mecha', 'Sonic', 'Astro', 'Cosmic', 'Void', 'Glitch'];
const NOUNS = ['Ninja', 'Rider', 'Samurai', 'Dragon', 'Phoenix', 'Wolf', 'Viper', 'Ghost', 'Striker', 'Titan', 'Vanguard', 'Cyborg'];

export interface UserIdentity {
  identifier: string;
  name: string;
}

export function getIdentity(): UserIdentity {
  // Execute only in browser environment
  if (typeof window === 'undefined') return { identifier: '', name: '' };
  
  const stored = localStorage.getItem('giveaway_identity');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      // Fallback if parsing fails
    }
  }

  const randomAdj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
  const randomNoun = NOUNS[Math.floor(Math.random() * NOUNS.length)];
  const randomNum = Math.floor(Math.random() * 9000) + 1000;
  
  const identity: UserIdentity = {
    identifier: uuidv4(),
    name: `${randomAdj}${randomNoun}#${randomNum}`
  };

  localStorage.setItem('giveaway_identity', JSON.stringify(identity));
  return identity;
}
