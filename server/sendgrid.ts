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

  const emailContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">New NEXOS Contact Form Submission</h2>
      
      <div style="background-color: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3 style="color: #0066cc; margin-top: 0;">Contact Information</h3>
        <p><strong>Name:</strong> ${formData.name}</p>
        <p><strong>Email:</strong> ${formData.email}</p>
        ${formData.phone ? `<p><strong>Phone:</strong> ${formData.phone}</p>` : ''}
        <p><strong>Company:</strong> ${formData.company}</p>
        <p><strong>Number of Locations:</strong> ${formData.locations}</p>
      </div>
      
      <div style="background-color: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3 style="color: #0066cc; margin-top: 0;">Message Details</h3>
        <p><strong>Subject:</strong> ${formData.subject}</p>
        <p><strong>Message:</strong></p>
        <p style="white-space: pre-wrap;">${formData.message}</p>
      </div>
      
      ${formData.source ? `
      <div style="background-color: #e8f4fd; padding: 15px; border-radius: 8px; border-left: 4px solid #0066cc;">
        <p style="margin: 0;"><strong>Source:</strong> ${formData.source}</p>
      </div>
      ` : ''}
      
      <hr style="margin: 30px 0; border: none; border-top: 1px solid #ddd;">
      
      <p style="color: #666; font-size: 12px;">
        This message was sent from the NEXOS contact form at ${new Date().toLocaleString()}
      </p>
    </div>
  `;

  const msg = {
    to: 'mike@titaninnovationsllc.com',
    from: 'mike@titaninnovationsllc.com', // Using your verified email as sender
    replyTo: formData.email,
    subject: `NEXOS Contact: ${formData.subject}`,
    text: `New contact from ${formData.name} (${formData.company})\n\nEmail: ${formData.email}\nPhone: ${formData.phone || 'Not provided'}\nLocations: ${formData.locations}\n\nMessage:\n${formData.message}`,
    html: emailContent,
  };

  try {
    console.log('📧 Attempting to send email with SendGrid...');
    console.log('📧 Message details:', {
      to: msg.to,
      from: msg.from,
      subject: msg.subject,
      replyTo: msg.replyTo
    });
    
    const response = await sgMail.send(msg);
    console.log(`✅ Contact email sent successfully!`);
    console.log('✅ SendGrid Response:', response[0].statusCode, response[0].headers);
    
    // Skip confirmation email for now to simplify debugging
    
    return true;
  } catch (error: any) {
    console.error('❌ SendGrid Error Details:', {
      message: error.message,
      code: error.code,
      response: error.response?.body
    });
    
    if (error.code === 403) {
      console.error('⚠️ SendGrid 403 Error - Check that mike@titaninnovationsllc.com is a verified sender in SendGrid');
      console.error('⚠️ Go to SendGrid Dashboard > Settings > Sender Authentication to verify the email');
    }
    
    return false;
  }
}