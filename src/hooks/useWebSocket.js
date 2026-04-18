import { useEffect, useRef } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

export function useWebSocket(topics, onMessage) {
  const onMessageRef = useRef(onMessage);
  onMessageRef.current = onMessage;

  // Stable key from topics array — only reconnect when topics actually change
  const topicsKey = topics.join(',');

  useEffect(() => {
    if (!topicsKey) return;

    const client = new Client({
      webSocketFactory: () => new SockJS('/ws'),
      reconnectDelay: 5000,
      onConnect: () => {
        topicsKey.split(',').forEach((topic) => {
          client.subscribe(topic, (msg) => {
            try { onMessageRef.current(JSON.parse(msg.body), topic); }
            catch { onMessageRef.current(msg.body, topic); }
          });
        });
      },
    });

    client.activate();
    return () => client.deactivate();
  }, [topicsKey]);
}
