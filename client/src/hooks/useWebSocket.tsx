import { useEffect, useState, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

interface WebSocketMessage {
  type: string;
  [key: string]: any;
}

export function useWebSocket() {
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [reconnectAttempts, setReconnectAttempts] = useState(0);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const connect = useCallback(() => {
    try {
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      
      console.log('Connecting to WebSocket:', wsUrl);
      const ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        console.log('WebSocket connected');
        setIsConnected(true);
        setReconnectAttempts(0);
        setSocket(ws);
      };

      ws.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          console.log('WebSocket message received:', message);
          
          // Handle different message types
          switch (message.type) {
            case 'connection':
              console.log('WebSocket connection confirmed');
              break;
              
            case 'sync_status_update':
              // Invalidate sync-related queries to fetch fresh data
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
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
          console.error('Raw message data:', event.data);
          // Don't crash the connection over a bad message
        }
      };

      ws.onclose = (event) => {
        console.log('WebSocket disconnected:', event.code, event.reason);
        setIsConnected(false);
        setSocket(null);
        
        // Only attempt to reconnect for abnormal closures (not intentional disconnects)
        if (event.code !== 1000 && event.code !== 1001 && reconnectAttempts < 5) {
          const delay = Math.min(1000 * Math.pow(2, reconnectAttempts), 30000);
          console.log(`Attempting to reconnect in ${delay}ms... (attempt ${reconnectAttempts + 1}/5)`);
          
          setTimeout(() => {
            setReconnectAttempts(prev => prev + 1);
            connect();
          }, delay);
        } else if (reconnectAttempts >= 5) {
          console.error('Max reconnection attempts reached');
          toast({
            title: "Connection Lost",
            description: "Unable to maintain real-time connection. Please refresh the page.",
            variant: "destructive",
          });
        }
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        setIsConnected(false);
      };

    } catch (error) {
      console.error('Error creating WebSocket connection:', error);
      setIsConnected(false);
    }
  }, [reconnectAttempts, queryClient, toast]);

  useEffect(() => {
    connect();

    return () => {
      if (socket) {
        console.log('Cleaning up WebSocket connection');
        socket.close(1000, 'Component unmounting');
      }
    };
  }, []);

  // Reset reconnection attempts on successful connection
  useEffect(() => {
    if (isConnected && reconnectAttempts > 0) {
      setReconnectAttempts(0);
    }
  }, [isConnected, reconnectAttempts]);

  const sendMessage = useCallback((message: WebSocketMessage) => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify(message));
    } else {
      console.warn('WebSocket not connected, cannot send message:', message);
    }
  }, [socket]);

  return {
    isConnected,
    sendMessage,
    reconnectAttempts
  };
}
