import { v4 as uuidv4 } from 'uuid';

export interface UserIdentity {
  identifier: string;
  name: string;
}

export function getOrCreateIdentifier(): string {
  if (typeof window === 'undefined') return '';
  
  const stored = localStorage.getItem('giveaway_identifier');
  if (stored) return stored;
  
  const id = uuidv4();
  localStorage.setItem('giveaway_identifier', id);
  return id;
}

export function getName(): string {
  if (typeof window === 'undefined') return '';
  return localStorage.getItem('giveaway_name') || '';
}

export function setName(name: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('giveaway_name', name);
}

export function getIdentity(): UserIdentity {
  if (typeof window === 'undefined') return { identifier: '', name: '' };
  
  return {
    identifier: getOrCreateIdentifier(),
    name: getName()
  };
}
