import { Router } from "express";
import { MailService } from '@sendgrid/mail';

const router = Router();

// Debug email endpoint to check detailed error
router.post('/debug-email-detailed', async (req, res) => {
  try {
    console.log('🔍 Debug: Checking SendGrid configuration...');
    
    if (!process.env.SENDGRID_API_KEY) {
      return res.status(500).json({ error: 'SENDGRID_API_KEY not configured' });
    }

    console.log('🔍 Debug: API key exists and starts with:', process.env.SENDGRID_API_KEY.substring(0, 3));

    const mailService = new MailService();
    mailService.setApiKey(process.env.SENDGRID_API_KEY);

    const testEmail = {
      to: 'test@example.com',
      from: 'mike@titaninnovationsllc.com',
      subject: 'NEXOS Email Test',
      text: 'This is a test email from NEXOS',
      html: '<p>This is a test email from NEXOS</p>'
    };

    console.log('🔍 Debug: Attempting to send email with from:', testEmail.from);

    await mailService.send(testEmail);
    
    console.log('✅ Debug: Email sent successfully');
    res.json({ success: true, message: 'Email sent successfully' });
    
  } catch (error: any) {
    console.error('❌ Debug: Detailed error:', {
      message: error.message,
      code: error.code,
      response: error.response?.body || 'No response body'
    });
    
    res.status(500).json({ 
      success: false, 
      error: error.message,
      code: error.code,
      details: error.response?.body || 'No additional details'
    });
  }
});

export { router as debugEmailRoutes };