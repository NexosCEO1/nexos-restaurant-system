import { sendEmail } from "./notificationService";

interface InvoiceData {
  subscriptionId: string;
  storeId: string;
  storeName: string;
  contactEmail: string;
  contactName: string;
  tier: string;
  locationCount: number;
  monthlyAmount: string;
  billingPeriod: {
    start: string;
    end: string;
  };
  services: string[];
  invoiceNumber: string;
  dueDate: string;
}

export class InvoiceService {
  // Generate detailed professional invoice for NEXOS enterprise services
  static generateDetailedInvoice(data: InvoiceData): string {
    const currentDate = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long', 
      day: 'numeric'
    });

    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>NEXOS Enterprise Services Invoice</title>
    <style>
        body { font-family: 'Arial', sans-serif; color: #1e293b; line-height: 1.6; margin: 0; padding: 20px; }
        .invoice-container { max-width: 800px; margin: 0 auto; }
        .header { border-bottom: 3px solid #0891b2; padding-bottom: 20px; margin-bottom: 30px; }
        .logo { font-size: 28px; font-weight: bold; color: #0891b2; margin-bottom: 5px; }
        .tagline { color: #64748b; font-size: 14px; }
        .invoice-details { display: flex; justify-content: space-between; margin-bottom: 30px; }
        .company-info, .client-info { flex: 1; }
        .client-info { text-align: right; }
        .invoice-meta { background: #f8fafc; padding: 20px; border-radius: 8px; margin-bottom: 30px; }
        .service-table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
        .service-table th, .service-table td { padding: 15px; text-align: left; border-bottom: 1px solid #e2e8f0; }
        .service-table th { background: #f1f5f9; font-weight: 600; color: #334155; }
        .total-section { background: #0891b2; color: white; padding: 20px; border-radius: 8px; margin-bottom: 30px; }
        .total-amount { font-size: 24px; font-weight: bold; text-align: center; }
        .terms { background: #fef3c7; padding: 15px; border-radius: 8px; border-left: 4px solid #f59e0b; }
        .footer { border-top: 2px solid #e2e8f0; padding-top: 20px; margin-top: 30px; text-align: center; color: #64748b; }
    </style>
</head>
<body>
    <div class="invoice-container">
        <!-- Header -->
        <div class="header">
            <div class="logo">NEXOS</div>
            <div class="tagline">Universal AI-Powered Restaurant Operating System</div>
        </div>

        <!-- Company & Client Info -->
        <div class="invoice-details">
            <div class="company-info">
                <h3>NEXOS Enterprise Systems</h3>
                <p>
                    Titan Innovations LLC<br>
                    Enterprise Restaurant Technology<br>
                    mike@titaninnovationsllc.com<br>
                    Universal POS Integration Services
                </p>
            </div>
            <div class="client-info">
                <h3>Bill To:</h3>
                <p>
                    <strong>${data.contactName}</strong><br>
                    ${data.storeName}<br>
                    ${data.contactEmail}<br>
                    ${data.locationCount} Restaurant Locations
                </p>
            </div>
        </div>

        <!-- Invoice Meta Information -->
        <div class="invoice-meta">
            <div style="display: flex; justify-content: space-between;">
                <div>
                    <strong>Invoice Number:</strong> ${data.invoiceNumber}<br>
                    <strong>Invoice Date:</strong> ${currentDate}<br>
                    <strong>Due Date:</strong> ${new Date(data.dueDate).toLocaleDateString('en-US')}
                </div>
                <div>
                    <strong>Billing Period:</strong><br>
                    ${data.billingPeriod.start} - ${data.billingPeriod.end}<br>
                    <strong>Service Tier:</strong> ${data.tier.charAt(0).toUpperCase() + data.tier.slice(1)}
                </div>
            </div>
        </div>

        <!-- Service Details Table -->
        <table class="service-table">
            <thead>
                <tr>
                    <th>Service Description</th>
                    <th>Locations</th>
                    <th>Rate per Location</th>
                    <th>Amount</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>
                        <strong>NEXOS ${data.tier.charAt(0).toUpperCase() + data.tier.slice(1)} Platform</strong><br>
                        <small>Universal AI-powered restaurant operating system with Toast POS integration</small>
                    </td>
                    <td>${data.locationCount}</td>
                    <td>$${(parseFloat(data.monthlyAmount) / data.locationCount).toLocaleString()}</td>
                    <td><strong>$${parseFloat(data.monthlyAmount).toLocaleString()}</strong></td>
                </tr>
            </tbody>
        </table>

        <!-- Included Services -->
        <div style="margin-bottom: 30px;">
            <h3>Included Enterprise Services:</h3>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 15px;">
                <div>✅ Toast POS → Rosnet Auto-Sync</div>
                <div>✅ AI-Powered Vendor Ordering</div>
                <div>✅ Automated Prep List Generation</div>
                <div>✅ Real-time Sales Validation</div>
                <div>✅ End-of-Day Automation</div>
                <div>✅ Military-Grade Security</div>
                <div>✅ 24/7 System Monitoring</div>
                <div>✅ Enterprise Support</div>
            </div>
        </div>

        <!-- Total Section -->
        <div class="total-section">
            <div class="total-amount">
                Total Due: $${parseFloat(data.monthlyAmount).toLocaleString()}
            </div>
            <div style="text-align: center; margin-top: 10px; opacity: 0.9;">
                Monthly Enterprise License - ${data.locationCount} Locations
            </div>
        </div>

        <!-- Payment Terms -->
        <div class="terms">
            <h4>Payment Terms & Information:</h4>
            <ul>
                <li><strong>Payment Method:</strong> Automatic billing via saved payment method</li>
                <li><strong>Due Date:</strong> ${new Date(data.dueDate).toLocaleDateString('en-US')}</li>
                <li><strong>Late Fees:</strong> 1.5% per month on overdue balances</li>
                <li><strong>Service Continuity:</strong> Uninterrupted NEXOS platform operation with automatic billing</li>
                <li><strong>Support:</strong> Enterprise-grade 24/7 technical support included</li>
            </ul>
        </div>

        <!-- Technical Specifications -->
        <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin-bottom: 30px;">
            <h4>Technical Service Specifications:</h4>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-top: 15px;">
                <div>
                    <strong>Data Processing:</strong><br>
                    • Real-time sync every 2 minutes<br>
                    • 99.84% accuracy guarantee<br>
                    • Military-grade encryption (AES-256-GCM)
                </div>
                <div>
                    <strong>System Integration:</strong><br>
                    • Toast POS API integration<br>
                    • Rosnet operational sync<br>
                    • Automated vendor management
                </div>
            </div>
        </div>

        <!-- Footer -->
        <div class="footer">
            <p>
                <strong>NEXOS Enterprise Systems</strong> | Titan Innovations LLC<br>
                Universal Restaurant Operating System | mike@titaninnovationsllc.com<br>
                This invoice is automatically generated and processed for your NEXOS enterprise service.
            </p>
        </div>
    </div>
</body>
</html>
    `;
  }

  // Send detailed monthly invoice to client
  static async sendMonthlyInvoice(subscriptionData: any): Promise<boolean> {
    try {
      const invoiceNumber = `NEXOS-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${subscriptionData.id.slice(0, 8).toUpperCase()}`;
      
      const billingPeriod = {
        start: new Date(subscriptionData.nextBillingDate.getTime() - (30 * 24 * 60 * 60 * 1000)).toLocaleDateString('en-US'),
        end: new Date(subscriptionData.nextBillingDate).toLocaleDateString('en-US')
      };

      const invoiceData: InvoiceData = {
        subscriptionId: subscriptionData.id,
        storeId: subscriptionData.storeId,
        storeName: "Enterprise Restaurant", // Would come from store data
        contactEmail: "client@restaurant.com", // Would come from subscription
        contactName: "Restaurant Manager", // Would come from subscription
        tier: subscriptionData.tier,
        locationCount: subscriptionData.locationCount,
        monthlyAmount: subscriptionData.monthlyAmount,
        billingPeriod,
        services: [
          "Toast POS Integration",
          "Rosnet Synchronization", 
          "AI Vendor Ordering",
          "Automated Prep Lists",
          "Military-Grade Security"
        ],
        invoiceNumber,
        dueDate: subscriptionData.nextBillingDate
      };

      const invoiceHtml = this.generateDetailedInvoice(invoiceData);

      const success = await sendEmail({
        to: invoiceData.contactEmail,
        from: "mike@titaninnovationsllc.com",
        subject: `NEXOS Enterprise Invoice ${invoiceNumber} - $${parseFloat(invoiceData.monthlyAmount).toLocaleString()}`,
        html: invoiceHtml,
        text: `NEXOS Enterprise Invoice ${invoiceNumber}\n\nMonthly Service: $${parseFloat(invoiceData.monthlyAmount).toLocaleString()}\nLocations: ${invoiceData.locationCount}\nDue: ${new Date(invoiceData.dueDate).toLocaleDateString('en-US')}\n\nThank you for choosing NEXOS enterprise restaurant automation.`
      });

      return success;
    } catch (error) {
      console.error('Error sending monthly invoice:', error);
      return false;
    }
  }
}