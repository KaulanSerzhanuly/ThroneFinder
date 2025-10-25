interface WarpStatus {
  busy: boolean;
  message: string;
  checkedAt: string;
}

// Mock responses for development
const mockResponses: WarpStatus[] = [
  {
    busy: true,
    message: "Warp is BUSY — it's doing galaxy brain stuff.",
    checkedAt: new Date().toISOString(),
  },
  {
    busy: true,
    message: "Warp is BUSY — please hold your horses and your nose.",
    checkedAt: new Date().toISOString(),
  },
  {
    busy: true,
    message: "Warp is juggling quarks. Not a great time.",
    checkedAt: new Date().toISOString(),
  },
  {
    busy: false,
    message: "Warp is CHILL — now's your moment.",
    checkedAt: new Date().toISOString(),
  },
  {
    busy: false,
    message: "Warp is CHILL — go go go!",
    checkedAt: new Date().toISOString(),
  },
  {
    busy: false,
    message: "The queue is emptier than a burrito wrapper.",
    checkedAt: new Date().toISOString(),
  },
];

/**
 * Fetches the current Warp status.
 * If VITE_WARP_STATUS_URL is set, uses real API.
 * Otherwise, returns mock data with random delay.
 */
export async function getWarpStatus(): Promise<WarpStatus> {
  const apiUrl = import.meta.env.VITE_WARP_STATUS_URL;

  if (apiUrl) {
    // Real API call
    const response = await fetch(apiUrl);
    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }
    return await response.json();
  } else {
    // Mock response with random delay
    const delay = Math.floor(Math.random() * 500) + 300; // 300-800ms
    await new Promise((resolve) => setTimeout(resolve, delay));
    
    const randomResponse = mockResponses[Math.floor(Math.random() * mockResponses.length)];
    return {
      ...randomResponse,
      checkedAt: new Date().toISOString(),
    };
  }
}