import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, AlertTriangle, Clock } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { AuditLog } from "@shared/schema";

export function DataValidationPanel() {
  const { data: auditLogs, isLoading } = useQuery({
    queryKey: ['/api/audit-logs'],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const validationMetrics = {
    accuracy: 99.97,
    processed: 1247,
    anomalies: 3
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case "success":
        return <CheckCircle className="text-green-600 text-xs" />;
      case "warning":
        return <AlertTriangle className="text-amber-600 text-xs" />;
      case "error":
      case "failed":
        return <AlertTriangle className="text-red-600 text-xs" />;
      default:
        return <Clock className="text-blue-600 text-xs" />;
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status.toLowerCase()) {
      case "success":
        return "inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-700";
      case "warning":
        return "inline-flex items-center px-2 py-1 rounded-full text-xs bg-amber-100 text-amber-700";
      case "error":
      case "failed":
        return "inline-flex items-center px-2 py-1 rounded-full text-xs bg-red-100 text-red-700";
      default:
        return "inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-700";
    }
  };

  const formatTime = (timestamp: string | Date) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
  };

  const getAccuracyColor = (accuracy: string | number) => {
    const acc = typeof accuracy === 'string' ? parseFloat(accuracy) : accuracy;
    if (acc >= 99.5) return "text-green-600";
    if (acc >= 95) return "text-amber-600";
    return "text-red-600";
  };

  return (
    <Card className="bg-card border-border" data-testid="data-validation-panel">
      <CardHeader className="border-b border-border">
        <CardTitle className="text-lg font-semibold text-foreground">Data Validation & Audit Trail</CardTitle>
        <p className="text-sm text-muted-foreground">Enterprise-grade accuracy monitoring</p>
      </CardHeader>
      <CardContent className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="text-center p-4 bg-green-50 rounded-lg" data-testid="validation-accuracy-metric">
            <div className="text-2xl font-bold text-green-600">{validationMetrics.accuracy}%</div>
            <div className="text-sm text-green-700">Validation Accuracy</div>
          </div>
          <div className="text-center p-4 bg-blue-50 rounded-lg" data-testid="records-processed-metric">
            <div className="text-2xl font-bold text-blue-600">{validationMetrics.processed.toLocaleString()}</div>
            <div className="text-sm text-blue-700">Records Processed Today</div>
          </div>
          <div className="text-center p-4 bg-amber-50 rounded-lg" data-testid="anomalies-detected-metric">
            <div className="text-2xl font-bold text-amber-600">{validationMetrics.anomalies}</div>
            <div className="text-sm text-amber-700">Anomalies Detected</div>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading audit logs...</p>
            </div>
          ) : (
            <table className="w-full" data-testid="audit-logs-table">
              <thead className="border-b border-border">
                <tr className="text-left">
                  <th className="py-3 px-4 font-semibold text-foreground">Timestamp</th>
                  <th className="py-3 px-4 font-semibold text-foreground">Operation</th>
                  <th className="py-3 px-4 font-semibold text-foreground">Source</th>
                  <th className="py-3 px-4 font-semibold text-foreground">Records</th>
                  <th className="py-3 px-4 font-semibold text-foreground">Status</th>
                  <th className="py-3 px-4 font-semibold text-foreground">Accuracy</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {auditLogs && Array.isArray(auditLogs) && auditLogs.length > 0 ? (
                  auditLogs.map((log: AuditLog, index: number) => (
                    <tr 
                      key={log.id} 
                      className="border-b border-border hover:bg-muted/50 transition-colors"
                      data-testid={`audit-log-row-${index}`}
                    >
                      <td className="py-3 px-4 text-muted-foreground">
                        {formatTime(log.timestamp)}
                      </td>
                      <td className="py-3 px-4 text-foreground">{log.operation}</td>
                      <td className="py-3 px-4 text-foreground">{log.source}</td>
                      <td className="py-3 px-4 text-foreground">{log.recordCount}</td>
                      <td className="py-3 px-4">
                        <span className={getStatusBadgeClass(log.status)}>
                          {getStatusIcon(log.status)}
                          <span className="ml-1">{log.status}</span>
                        </span>
                      </td>
                      <td className={`py-3 px-4 font-semibold ${getAccuracyColor(log.accuracy)}`}>
                        {parseFloat(log.accuracy).toFixed(1)}%
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-muted-foreground">
                      <Clock className="h-12 w-12 mx-auto mb-4" />
                      <p>No audit logs available</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
