import { useEffect, useState, useCallback, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

interface WebSocketMessage {
  type: string;
  [key: string]: any;
}

export function useWebSocket() {
  const [connected, setConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttempts = useRef(0);
  const maxReconnectAttempts = 10;
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const connect = useCallback(async () => {
    try {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws`;

      console.log('Connecting to WebSocket:', wsUrl);

      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log('WebSocket connected');
        setConnected(true);
        setError(null);
        reconnectAttempts.current = 0;
      };

      ws.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          console.log('WebSocket message received:', message);
          setLastMessage(message);

          // Handle different message types
          switch (message.type) {
            case 'connection':
              console.log('WebSocket connection confirmed');
              break;

            case 'sync_status_update':
              queryClient.invalidateQueries({ queryKey: ['/api/sync/operations'] });
              queryClient.invalidateQueries({ queryKey: ['/api/dashboard/status'] });
              break;

            case 'manual_sync_started':
              toast({
                title: "Sync Started",
                description: "Manual synchronization has been initiated.",
              });
              queryClient.invalidateQueries({ queryKey: ['/api/sync/operations'] });
              break;

            case 'prep_list_generated':
            case 'prep_list_regenerated':
              toast({
                title: "Prep List Updated",
                description: `Prep list has been ${message.type === 'prep_list_generated' ? 'generated' : 'regenerated'} successfully.`,
              });
              queryClient.invalidateQueries({ queryKey: ['/api/prep-list/default_store'] });
              break;

            case 'prep_item_updated':
              queryClient.invalidateQueries({ queryKey: ['/api/prep-list/default_store'] });
              break;

            case 'eod_closure':
              if (message.status === 'completed') {
                toast({
                  title: "End-of-Day Complete",
                  description: "Daily closure has been completed successfully.",
                });
              } else if (message.status === 'failed') {
                toast({
                  title: "End-of-Day Failed",
                  description: message.error || "End-of-day closure failed.",
                  variant: "destructive",
                });
              }
              queryClient.invalidateQueries({ queryKey: ['/api/sync/operations'] });
              queryClient.invalidateQueries({ queryKey: ['/api/audit-logs'] });
              break;

            case 'manual_eod_started':
              toast({
                title: "EOD Started",
                description: "Manual end-of-day closure has been initiated.",
              });
              queryClient.invalidateQueries({ queryKey: ['/api/sync/operations'] });
              break;

            default:
              console.log('Unknown message type:', message.type);
          }
        } catch (parseError) {
          console.error('Error parsing WebSocket message:', parseError);
          console.error('Raw message data:', event.data);
          setError('Failed to parse WebSocket message');
        }
      };

      ws.onclose = (event) => {
        console.log('WebSocket disconnected:', event.code, event.reason);
        setConnected(false);
        setLastMessage(null);

        // Only attempt reconnect if it wasn't a normal closure
        if (event.code !== 1000 && reconnectAttempts.current < maxReconnectAttempts) {
          const delay = Math.min(1000 * Math.pow(2, reconnectAttempts.current), 15000); // Max 15s delay
          console.log(`Attempting to reconnect in ${delay}ms... (attempt ${reconnectAttempts.current + 1}/${maxReconnectAttempts})`);

          reconnectTimeoutRef.current = setTimeout(() => {
            reconnectAttempts.current++;
            connect().catch(error => {
              console.error('Reconnection failed:', error);
              setError('Reconnection failed');
            });
          }, delay);
        } else if (event.code !== 1000) {
          console.error('Max reconnection attempts reached');
          setError('Failed to connect after multiple attempts');
          toast({
            title: "Connection Lost",
            description: "Unable to maintain real-time connection. Please refresh the page.",
            variant: "destructive",
          });
        }
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        setError('WebSocket connection error');
        setConnected(false); // Ensure connected state is false on error
        // wsRef.current = null; // Let onclose handle closing and potential reconnect
      };
    } catch (connectionError) {
      console.error('Error creating WebSocket connection:', connectionError);
      setError('Failed to create WebSocket connection');
      setConnected(false);
      // Schedule reconnect if WebSocket creation fails
      if (reconnectAttempts.current < maxReconnectAttempts) {
        const delay = Math.min(1000 * Math.pow(2, reconnectAttempts.current), 30000);
        console.log(`Attempting to reconnect in ${delay}ms... (attempt ${reconnectAttempts.current + 1}/${maxReconnectAttempts})`);

        reconnectTimeoutRef.current = setTimeout(() => {
          reconnectAttempts.current++;
          connect().catch(error => {
            console.error('Reconnection failed:', error);
            setError('Reconnection failed');
          });
        }, delay);
      } else {
        console.error('Max reconnection attempts reached');
        setError('Failed to connect after multiple attempts');
        toast({
          title: "Connection Lost",
          description: "Unable to maintain real-time connection. Please refresh the page.",
          variant: "destructive",
        });
      }
    }
  }, [queryClient, toast]); // Added dependencies for toast and queryClient

  const handleUnhandledRejection = useCallback((event: PromiseRejectionEvent) => {
    // Check if the rejection is related to our WebSocket logic
    if (event.reason && typeof event.reason === 'object' && (event.reason as any).message?.includes('WebSocket')) {
      console.error('Unhandled promise rejection in WebSocket context:', event.reason);
      // Optionally, you could try to trigger a reconnect or show a specific error
      // setError('A critical WebSocket error occurred');
    }
    // Prevent the default browser behavior (e.g., logging to console twice)
    // event.preventDefault(); // Only prevent if you are sure it's handled. Might hide other issues.
  }, []);


  useEffect(() => {
    connect().catch(error => {
      console.error('Initial WebSocket connection failed:', error);
      setError('Initial connection failed');
    });

    window.addEventListener('unhandledrejection', handleUnhandledRejection);

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      // Close the WebSocket connection gracefully
      if (wsRef.current && wsRef.current.readyState !== WebSocket.CLOSED && wsRef.current.readyState !== WebSocket.CLOSING) {
        wsRef.current.close(1000, 'Component unmounting');
      }
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    };
  }, [connect, handleUnhandledRejection]); // Added handleUnhandledRejection to dependency array

  // Reset reconnection attempts on successful connection
  useEffect(() => {
    if (connected && reconnectAttempts.current > 0) {
      console.log('Connection re-established, resetting reconnect attempts.');
      reconnectAttempts.current = 0;
    }
  }, [connected]);

  const sendMessage = useCallback((message: WebSocketMessage) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      try {
        wsRef.current.send(JSON.stringify(message));
      } catch (sendError) {
        console.error('Error sending WebSocket message:', sendError);
        setError('Failed to send message');
      }
    } else {
      console.warn('WebSocket not connected or not open, cannot send message:', message);
      // Optionally, queue the message or inform the user
      setError('WebSocket is not ready to send messages');
    }
  }, []);

  return {
    connected,
    lastMessage,
    error,
    sendMessage,
  };
}