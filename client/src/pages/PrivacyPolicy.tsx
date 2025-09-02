export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-12">
      <div className="max-w-4xl mx-auto px-6">
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-200 mb-8">
            Privacy Policy
          </h1>
          
          <div className="space-y-6 text-slate-700 dark:text-slate-300">
            <section>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
                <strong>Effective Date:</strong> September 2, 2025
                <br />
                <strong>Last Updated:</strong> September 2, 2025
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-4">
                1. Introduction
              </h2>
              <p>
                NEXOS ("we," "our," or "us") is committed to protecting your privacy and ensuring the security of your personal information. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our universal AI-powered restaurant operating system and related services.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-4">
                2. Information We Collect
              </h2>
              <h3 className="text-lg font-medium text-slate-700 dark:text-slate-300 mb-2">
                2.1 Personal Information
              </h3>
              <ul className="list-disc list-inside space-y-2 mb-4">
                <li>Name, email address, phone number, and job title</li>
                <li>Company information including restaurant chain details</li>
                <li>Billing and payment information (processed securely through Stripe)</li>
                <li>Account credentials and authentication data</li>
              </ul>

              <h3 className="text-lg font-medium text-slate-700 dark:text-slate-300 mb-2">
                2.2 Business Data
              </h3>
              <ul className="list-disc list-inside space-y-2 mb-4">
                <li>POS system data including sales transactions, inventory levels, and menu items</li>
                <li>Employee scheduling and labor data</li>
                <li>Vendor and supplier information</li>
                <li>Financial and operational metrics</li>
              </ul>

              <h3 className="text-lg font-medium text-slate-700 dark:text-slate-300 mb-2">
                2.3 Technical Information
              </h3>
              <ul className="list-disc list-inside space-y-2">
                <li>System integration credentials (encrypted with military-grade AES-256)</li>
                <li>API usage logs and performance metrics</li>
                <li>Device information and IP addresses</li>
                <li>Usage patterns and feature utilization data</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-4">
                3. How We Use Your Information
              </h2>
              <ul className="list-disc list-inside space-y-2">
                <li><strong>Service Delivery:</strong> Provide automated restaurant operations, sync POS data, generate prep lists, and manage vendor ordering</li>
                <li><strong>AI Enhancement:</strong> Improve our AI algorithms for demand prediction, waste reduction, and operational optimization</li>
                <li><strong>Support & Implementation:</strong> Provide technical support, onboarding, and system implementation services</li>
                <li><strong>Billing & Administration:</strong> Process payments, manage subscriptions, and maintain customer accounts</li>
                <li><strong>Security & Compliance:</strong> Monitor system security, detect anomalies, and ensure data integrity</li>
                <li><strong>Business Intelligence:</strong> Generate anonymized insights to improve restaurant industry automation</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-4">
                4. Data Security & Encryption
              </h2>
              <div className="bg-cyan-50 dark:bg-cyan-950 p-4 rounded-lg border border-cyan-200 dark:border-cyan-800 mb-4">
                <h3 className="text-lg font-medium text-cyan-900 dark:text-cyan-100 mb-2">
                  Military-Grade Security
                </h3>
                <ul className="list-disc list-inside space-y-1 text-cyan-800 dark:text-cyan-200">
                  <li>AES-256-GCM encryption for all sensitive data</li>
                  <li>End-to-end encryption for POS system credentials</li>
                  <li>Real-time security monitoring and threat detection</li>
                  <li>Multi-factor authentication and secure access controls</li>
                  <li>Regular security audits and penetration testing</li>
                </ul>
              </div>
              <p>
                We employ industry-leading security measures including encrypted data transmission, secure cloud infrastructure, and comprehensive access controls to protect your information from unauthorized access, alteration, disclosure, or destruction.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-4">
                5. Information Sharing & Disclosure
              </h2>
              <p className="mb-4">We do not sell, trade, or rent your personal information. We may share information only in the following circumstances:</p>
              <ul className="list-disc list-inside space-y-2">
                <li><strong>Service Providers:</strong> With trusted third-party integrations (Toast POS, Rosnet, payment processors) necessary for service delivery</li>
                <li><strong>Legal Requirements:</strong> When required by law, subpoena, or to protect our legal rights</li>
                <li><strong>Business Transfers:</strong> In connection with mergers, acquisitions, or business transfers (with continued privacy protection)</li>
                <li><strong>Consent:</strong> With your explicit permission for specific purposes</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-4">
                6. Data Retention
              </h2>
              <p>
                We retain your information for as long as necessary to provide services, comply with legal obligations, resolve disputes, and enforce agreements. Business data is typically retained for 7 years for operational and compliance purposes. You may request data deletion subject to legal and operational requirements.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-4">
                7. Your Rights & Choices
              </h2>
              <ul className="list-disc list-inside space-y-2">
                <li><strong>Access:</strong> Request access to your personal information we maintain</li>
                <li><strong>Correction:</strong> Request correction of inaccurate or incomplete information</li>
                <li><strong>Deletion:</strong> Request deletion of your personal information (subject to legal requirements)</li>
                <li><strong>Portability:</strong> Request transfer of your data to another service provider</li>
                <li><strong>Opt-out:</strong> Unsubscribe from marketing communications</li>
              </ul>
              <p className="mt-4">
                To exercise these rights, contact us at <strong>privacy@nexos.io</strong> or through your account settings.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-4">
                8. International Data Transfers
              </h2>
              <p>
                Your information may be processed in countries other than your residence. We ensure appropriate safeguards are in place, including data processing agreements and compliance with applicable data protection laws.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-4">
                9. Changes to This Policy
              </h2>
              <p>
                We may update this Privacy Policy periodically. Material changes will be communicated through email notification and prominent website notices. Continued use of our services constitutes acceptance of the updated policy.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-4">
                10. Contact Information
              </h2>
              <div className="bg-slate-100 dark:bg-slate-700 p-4 rounded-lg">
                <p className="mb-2"><strong>NEXOS Privacy Team</strong></p>
                <p className="mb-1">Email: <strong>privacy@nexos.io</strong></p>
                <p className="mb-1">Support: <strong>support@nexos.io</strong></p>
                <p>Phone: <strong>1-800-NEXOS-AI</strong></p>
              </div>
            </section>

            <section className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-700">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                This Privacy Policy is designed to comply with GDPR, CCPA, and other applicable data protection regulations. 
                For specific compliance questions or concerns, please contact our privacy team.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}