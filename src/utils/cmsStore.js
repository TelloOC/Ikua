import { useState, useEffect } from 'react';
import {
  storiesData,
  cultureInfo,
  numbersList,
  alphabetList,
  animalsList,
  natureList
} from '../data/kokamaData';

const CONTENT_KEY = 'ikua_cms_content_v1';
const MESSAGES_KEY = 'ikua_cms_messages_v1';
const SESSION_KEY = 'ikua_cms_admin_session_v1';

// Credenciales básicas de administrador (100% JS)
const ADMIN_USER = 'admin';
const ADMIN_PASS = 'ikua2026';

const contentListeners = new Set();
const messageListeners = new Set();

function getDefaultContent() {
  return {
    stories: [...storiesData],
    culture: [...cultureInfo],
    numbers: [...numbersList],
    alphabet: [...alphabetList],
    animals: [...animalsList],
    nature: [...natureList]
  };
}

export function loadCmsContent() {
  try {
    const raw = localStorage.getItem(CONTENT_KEY);
    if (!raw) return getDefaultContent();
    const parsed = JSON.parse(raw);
    const defaults = getDefaultContent();
    return {
      stories: Array.isArray(parsed.stories) ? parsed.stories : defaults.stories,
      culture: Array.isArray(parsed.culture) ? parsed.culture : defaults.culture,
      numbers: Array.isArray(parsed.numbers) ? parsed.numbers : defaults.numbers,
      alphabet: Array.isArray(parsed.alphabet) ? parsed.alphabet : defaults.alphabet,
      animals: Array.isArray(parsed.animals) ? parsed.animals : defaults.animals,
      nature: Array.isArray(parsed.nature) ? parsed.nature : defaults.nature
    };
  } catch {
    return getDefaultContent();
  }
}

export function saveCmsContent(nextContent) {
  localStorage.setItem(CONTENT_KEY, JSON.stringify(nextContent));
  contentListeners.forEach((fn) => fn(nextContent));
}

export function resetCmsContent() {
  const defaults = getDefaultContent();
  localStorage.removeItem(CONTENT_KEY);
  contentListeners.forEach((fn) => fn(defaults));
  return defaults;
}

export function loadContactMessages() {
  try {
    const raw = localStorage.getItem(MESSAGES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveContactMessage({ name, email, message }) {
  const current = loadContactMessages();
  const entry = {
    id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: name.trim(),
    email: email.trim(),
    message: (message || '').trim() || '(Sin mensaje adicional)',
    createdAt: new Date().toISOString(),
    status: 'nuevo',
    replyText: '',
    repliedAt: null
  };
  const next = [entry, ...current];
  localStorage.setItem(MESSAGES_KEY, JSON.stringify(next));
  messageListeners.forEach((fn) => fn(next));
  return entry;
}

export function markMessageReplied(id, replyText) {
  const current = loadContactMessages();
  const next = current.map((m) =>
    m.id === id
      ? {
          ...m,
          status: 'respondido',
          replyText: replyText.trim(),
          repliedAt: new Date().toISOString()
        }
      : m
  );
  localStorage.setItem(MESSAGES_KEY, JSON.stringify(next));
  messageListeners.forEach((fn) => fn(next));
  return next;
}

export function deleteContactMessage(id) {
  const current = loadContactMessages();
  const next = current.filter((m) => m.id !== id);
  localStorage.setItem(MESSAGES_KEY, JSON.stringify(next));
  messageListeners.forEach((fn) => fn(next));
  return next;
}

// Autenticación básica del Admin en JS
export function isAdminLoggedIn() {
  try {
    return sessionStorage.getItem(SESSION_KEY) === 'authenticated';
  } catch {
    return false;
  }
}

export function loginAdmin(username, password) {
  if (username.trim() === ADMIN_USER && password === ADMIN_PASS) {
    sessionStorage.setItem(SESSION_KEY, 'authenticated');
    return true;
  }
  return false;
}

export function logoutAdmin() {
  sessionStorage.removeItem(SESSION_KEY);
}

// Hooks de React para sincronizar cambios del CMS en vivo
export function useCmsContent() {
  const [content, setContent] = useState(loadCmsContent);

  useEffect(() => {
    contentListeners.add(setContent);
    return () => contentListeners.delete(setContent);
  }, []);

  return content;
}

export function useCmsMessages() {
  const [messages, setMessages] = useState(loadContactMessages);

  useEffect(() => {
    messageListeners.add(setMessages);
    return () => messageListeners.delete(setMessages);
  }, []);

  return messages;
}
