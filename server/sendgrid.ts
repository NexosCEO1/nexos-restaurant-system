import sgMail from '@sendgrid/mail';

if (!process.env.SENDGRID_API_KEY) {
  console.error("SENDGRID_API_KEY environment variable is not set");
} else {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
  console.log("📧 SendGrid email service initialized");
}

interface ContactFormData {
  name: string;
  email: string;
  phone?: string;
  company: string;
  locations: number;
  subject: string;
  message: string;
  source?: string;
}

export async function sendContactEmail(formData: ContactFormData): Promise<boolean> {
  if (!process.env.SENDGRID_API_KEY) {
    console.error("Cannot send email: SENDGRID_API_KEY not configured");
    return false;
  }

  // Professional HTML email template that won't trigger spam filters
  const emailContent = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>NEXOS Contact Form Submission</title>
    </head>
    <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8f9fa;">
      <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; padding: 0;">
        
        <!-- Header -->
        <div style="background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); padding: 30px 40px; text-align: center;">
          <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 600; letter-spacing: -0.5px;">
            NEXOS Enterprise
          </h1>
          <p style="color: #e0e7ff; margin: 8px 0 0 0; font-size: 16px;">
            Restaurant Operating System
          </p>
        </div>
        
        <!-- Content -->
        <div style="padding: 40px;">
          <h2 style="color: #1f2937; margin: 0 0 24px 0; font-size: 24px; font-weight: 600;">
            New Customer Inquiry
          </h2>
          
          <p style="color: #6b7280; margin: 0 0 32px 0; font-size: 16px; line-height: 1.6;">
            You have received a new contact form submission from your NEXOS website.
          </p>
          
          <!-- Contact Information -->
          <div style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 12px; padding: 24px; margin-bottom: 24px;">
            <h3 style="color: #1f2937; margin: 0 0 16px 0; font-size: 18px; font-weight: 600;">
              Contact Information
            </h3>
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; color: #374151; font-weight: 600; width: 120px; vertical-align: top;">Name:</td>
                <td style="padding: 8px 0; color: #1f2937;">${formData.name}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #374151; font-weight: 600; vertical-align: top;">Email:</td>
                <td style="padding: 8px 0; color: #1f2937;"><a href="mailto:${formData.email}" style="color: #2563eb; text-decoration: none;">${formData.email}</a></td>
              </tr>
              ${formData.phone ? `
              <tr>
                <td style="padding: 8px 0; color: #374151; font-weight: 600; vertical-align: top;">Phone:</td>
                <td style="padding: 8px 0; color: #1f2937;"><a href="tel:${formData.phone}" style="color: #2563eb; text-decoration: none;">${formData.phone}</a></td>
              </tr>
              ` : ''}
              <tr>
                <td style="padding: 8px 0; color: #374151; font-weight: 600; vertical-align: top;">Company:</td>
                <td style="padding: 8px 0; color: #1f2937; font-weight: 600;">${formData.company}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #374151; font-weight: 600; vertical-align: top;">Locations:</td>
                <td style="padding: 8px 0; color: #1f2937;">${formData.locations} restaurant${formData.locations !== 1 ? 's' : ''}</td>
              </tr>
            </table>
          </div>
          
          <!-- Message Details -->
          <div style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 12px; padding: 24px; margin-bottom: 24px;">
            <h3 style="color: #1f2937; margin: 0 0 16px 0; font-size: 18px; font-weight: 600;">
              Inquiry Details
            </h3>
            <div style="margin-bottom: 16px;">
              <strong style="color: #374151;">Subject:</strong>
              <div style="color: #1f2937; margin-top: 4px; font-size: 16px;">${formData.subject}</div>
            </div>
            <div>
              <strong style="color: #374151;">Message:</strong>
              <div style="color: #1f2937; margin-top: 8px; padding: 16px; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 8px; white-space: pre-wrap; line-height: 1.6;">${formData.message}</div>
            </div>
          </div>
          
          ${formData.source ? `
          <!-- Source Information -->
          <div style="background-color: #eff6ff; border: 1px solid #bfdbfe; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
            <div style="color: #1e40af;">
              <strong>Lead Source:</strong> ${formData.source}
            </div>
          </div>
          ` : ''}
          
          <!-- Call to Action -->
          <div style="text-align: center; margin: 32px 0;">
            <a href="mailto:${formData.email}?subject=Re: ${encodeURIComponent(formData.subject)}" 
               style="display: inline-block; background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); color: #ffffff; text-decoration: none; padding: 14px 28px; border-radius: 8px; font-weight: 600; font-size: 16px;">
              Reply to ${formData.name}
            </a>
          </div>
        </div>
        
        <!-- Footer -->
        <div style="background-color: #f9fafb; padding: 24px 40px; border-top: 1px solid #e5e7eb; text-align: center;">
          <p style="color: #6b7280; margin: 0; font-size: 14px;">
            Sent via NEXOS Contact Form • ${new Date().toLocaleString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric', 
              hour: '2-digit', 
              minute: '2-digit',
              timeZoneName: 'short'
            })}
          </p>
          <p style="color: #9ca3af; margin: 8px 0 0 0; font-size: 12px;">
            © 2025 NEXOS Corporation. Enterprise Restaurant Technology.
          </p>
        </div>
      </div>
    </body>
    </html>
  `;

  // Plain text version for better deliverability
  const textContent = `
NEXOS Enterprise - New Customer Inquiry

Contact Information:
Name: ${formData.name}
Email: ${formData.email}
${formData.phone ? `Phone: ${formData.phone}\n` : ''}Company: ${formData.company}
Locations: ${formData.locations} restaurant${formData.locations !== 1 ? 's' : ''}

Inquiry Details:
Subject: ${formData.subject}

Message:
${formData.message}

${formData.source ? `Lead Source: ${formData.source}\n` : ''}
---
Sent via NEXOS Contact Form
${new Date().toLocaleString()}
  `.trim();

  const msg = {
    to: 'mike@titaninnovationsllc.com',
    from: {
      email: 'mike@titaninnovationsllc.com',
      name: 'NEXOS Contact Form'
    },
    replyTo: {
      email: formData.email,
      name: formData.name
    },
    subject: `🍽️ NEXOS Inquiry: ${formData.subject} - ${formData.company}`,
    text: textContent,
    html: emailContent,
    headers: {
      'X-Priority': '3',
      'X-MSMail-Priority': 'Normal',
      'Importance': 'Normal',
      'X-Mailer': 'NEXOS Enterprise Contact System v1.0',
      'List-Unsubscribe': '<mailto:unsubscribe@titaninnovationsllc.com>',
      'X-Entity-ID': `contact-${Date.now()}`,
      'X-MC-Track': 'opens,clicks'
    },
    categories: ['contact-form', 'nexos-leads'],
    customArgs: {
      source: formData.source || 'website',
      company: formData.company,
      locations: formData.locations.toString(),
      timestamp: new Date().toISOString()
    }
  };

  try {
    console.log('📧 Attempting to send email with SendGrid...');
    console.log('📧 Enhanced message details:', {
      to: msg.to,
      from: msg.from,
      subject: msg.subject,
      replyTo: msg.replyTo,
      categories: msg.categories,
      hasHeaders: Object.keys(msg.headers || {}).length > 0
    });
    
    const response = await sgMail.send(msg);
    console.log(`✅ Contact email sent successfully!`);
    console.log('✅ SendGrid Response Details:', {
      statusCode: response[0].statusCode,
      messageId: response[0].headers['x-message-id'],
      timestamp: new Date().toISOString()
    });
    
    // Log for debugging
    console.log('📊 Email Analytics:', {
      recipient: msg.to,
      company: formData.company,
      locations: formData.locations,
      source: formData.source || 'direct'
    });
    
    return true;
  } catch (error: any) {
    console.error('❌ SendGrid Error Details:', {
      message: error.message,
      code: error.code,
      statusCode: error.response?.status,
      body: error.response?.body,
      timestamp: new Date().toISOString()
    });
    
    // Specific error handling
    if (error.code === 403) {
      console.error('⚠️ AUTHENTICATION ERROR:');
      console.error('   • Verify mike@titaninnovationsllc.com is authenticated in SendGrid');
      console.error('   • Check SendGrid Dashboard > Settings > Sender Authentication');
      console.error('   • Ensure SPF/DKIM records are properly configured');
    } else if (error.code === 400) {
      console.error('⚠️ REQUEST ERROR:');
      console.error('   • Invalid email format or missing required fields');
      console.error('   • Check message content and recipient address');
    } else if (error.code >= 500) {
      console.error('⚠️ SENDGRID SERVER ERROR:');
      console.error('   • Temporary issue with SendGrid service');
      console.error('   • Retry the request in a few moments');
    }
    
    return false;
  }
}

// Test email function for debugging
export async function sendTestEmail(recipient: string = 'mike@titaninnovationsllc.com'): Promise<boolean> {
  const testData: ContactFormData = {
    name: 'NEXOS Test System',
    email: 'test@nexos-system.com',
    phone: '+1 (555) 123-4567',
    company: 'Test Restaurant Group',
    locations: 5,
    subject: 'Email Delivery Test',
    message: 'This is a test email to verify the NEXOS contact form is working correctly. If you receive this message, email delivery is functioning properly.',
    source: 'system-test'
  };

  console.log('🧪 Sending test email to verify delivery...');
  return await sendContactEmail(testData);
}