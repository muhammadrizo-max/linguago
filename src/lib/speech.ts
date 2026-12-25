import {
  ApiClientError,
  buildApiUrl,
  NETWORK_ERROR_MESSAGE,
  parseErrorResponse,
} from '../api/client';
import { API_ENDPOINTS } from '../api/contract';
import { useAuthStore } from '../store/authStore';

const ttsBlobUrlCache = new Map<string, string>();
let activeAudio: HTMLAudioElement | null = null;

export function sanitizeTtsWord(raw: string): string {
  return raw
    .replace(/[^\p{L}\s]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function stopActiveAudio(): void {
  if (!activeAudio) return;
  try {
    activeAudio.pause();
    activeAudio.currentTime = 0;
  } catch {
    // Ignore pause errors on restricted mobile webviews
  }
  activeAudio = null;
}

export async function playWordTts(rawWord: string): Promise<void> {
  const cleanWord = sanitizeTtsWord(rawWord);
  if (!cleanWord) return;

  const cacheKey = cleanWord.toLowerCase();
  let objectUrl = ttsBlobUrlCache.get(cacheKey);

  if (!objectUrl) {
    const token = useAuthStore.getState().accessToken;
    const headers: Record<string, string> = {};
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    let response: Response;
    try {
      response = await fetch(
        buildApiUrl(API_ENDPOINTS.TTS, { text: cleanWord }),
        { headers },
      );
    } catch (error) {
      if (error instanceof ApiClientError) {
        throw error;
      }
      throw new ApiClientError(0, 'NETWORK_ERROR', NETWORK_ERROR_MESSAGE);
    }

    if (!response.ok) {
      throw await parseErrorResponse(response);
    }

    const blob = await response.blob();
    objectUrl = URL.createObjectURL(blob);
    ttsBlobUrlCache.set(cacheKey, objectUrl);
  }

  stopActiveAudio();
  const audio = new Audio(objectUrl);
  activeAudio = audio;

  audio.addEventListener('ended', () => {
    if (activeAudio === audio) {
      activeAudio = null;
    }
  });

  try {
    await audio.play();
  } catch (error) {
    if (activeAudio === audio) {
      activeAudio = null;
    }
    if (error instanceof DOMException && error.name === 'AbortError') {
      return;
    }
    throw error instanceof Error
      ? error
      : new Error(NETWORK_ERROR_MESSAGE);
  }
}
