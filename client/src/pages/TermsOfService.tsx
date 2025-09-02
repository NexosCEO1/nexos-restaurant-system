export default function TermsOfService() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-12">
      <div className="max-w-4xl mx-auto px-6">
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-200 mb-8">
            Terms of Service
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
                1. Acceptance of Terms
              </h2>
              <p>
                By accessing or using NEXOS (the "Service"), you agree to be bound by these Terms of Service ("Terms"). If you disagree with any part of these terms, you may not access the Service. These Terms apply to all users, including restaurant operators, managers, and enterprise clients.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-4">
                2. Service Description
              </h2>
              <p className="mb-4">
                NEXOS is a universal AI-powered restaurant operating system that provides:
              </p>
              <ul className="list-disc list-inside space-y-2">
                <li>Automated POS system integration (Toast, Clover, Square, TRAY, etc.)</li>
                <li>AI-powered prep list generation and inventory management</li>
                <li>Automated vendor ordering with 96.3% accuracy</li>
                <li>Real-time data synchronization and validation</li>
                <li>End-of-day operations automation</li>
                <li>Business intelligence and analytics</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-4">
                3. Subscription Plans & Billing
              </h2>
              <div className="bg-cyan-50 dark:bg-cyan-950 p-4 rounded-lg border border-cyan-200 dark:border-cyan-800 mb-4">
                <h3 className="text-lg font-medium text-cyan-900 dark:text-cyan-100 mb-2">
                  Enterprise Pricing Tiers
                </h3>
                <ul className="list-disc list-inside space-y-1 text-cyan-800 dark:text-cyan-200 text-sm">
                  <li><strong>Essential (1-19 locations):</strong> $2,750/month per location</li>
                  <li><strong>Professional (20-49 locations):</strong> $2,400/month per location</li>
                  <li><strong>Advanced (50-99 locations):</strong> $2,100/month per location</li>
                  <li><strong>Enterprise (100+ locations):</strong> $1,950/month per location</li>
                </ul>
              </div>
              <ul className="list-disc list-inside space-y-2">
                <li>All subscriptions are billed monthly in advance</li>
                <li>Pricing is per location/restaurant</li>
                <li>Automatic tier adjustment based on location count</li>
                <li>Payment processing via Stripe with enterprise security</li>
                <li>30-day payment terms for Enterprise tier</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-4">
                4. Implementation & Support
              </h2>
              <ul className="list-disc list-inside space-y-2">
                <li><strong>Implementation Timeline:</strong> 5-10 business days from credential submission</li>
                <li><strong>System Requirements:</strong> Compatible POS system with API access</li>
                <li><strong>Training:</strong> Comprehensive staff training included</li>
                <li><strong>Support:</strong> 24/7 technical support and monitoring</li>
                <li><strong>Go-Live Assistance:</strong> Dedicated implementation specialist</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-4">
                5. User Responsibilities
              </h2>
              <h3 className="text-lg font-medium text-slate-700 dark:text-slate-300 mb-2">
                5.1 Account Security
              </h3>
              <ul className="list-disc list-inside space-y-2 mb-4">
                <li>Maintain confidentiality of login credentials</li>
                <li>Provide accurate POS system and integration credentials</li>
                <li>Promptly notify us of any security breaches</li>
                <li>Ensure authorized personnel access only</li>
              </ul>

              <h3 className="text-lg font-medium text-slate-700 dark:text-slate-300 mb-2">
                5.2 Data Accuracy
              </h3>
              <ul className="list-disc list-inside space-y-2 mb-4">
                <li>Provide accurate restaurant and business information</li>
                <li>Maintain current POS system configurations</li>
                <li>Report data discrepancies promptly</li>
                <li>Ensure compliance with local health and safety regulations</li>
              </ul>

              <h3 className="text-lg font-medium text-slate-700 dark:text-slate-300 mb-2">
                5.3 Prohibited Uses
              </h3>
              <ul className="list-disc list-inside space-y-2">
                <li>Reverse engineering or attempting to access source code</li>
                <li>Sharing account access with unauthorized parties</li>
                <li>Using the service for illegal or fraudulent activities</li>
                <li>Interfering with service availability or security</li>
                <li>Violating any applicable laws or regulations</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-4">
                6. Service Level Agreement (SLA)
              </h2>
              <div className="bg-green-50 dark:bg-green-950 p-4 rounded-lg border border-green-200 dark:border-green-800 mb-4">
                <h3 className="text-lg font-medium text-green-900 dark:text-green-100 mb-2">
                  Performance Guarantees
                </h3>
                <ul className="list-disc list-inside space-y-1 text-green-800 dark:text-green-200 text-sm">
                  <li><strong>Uptime:</strong> 99.9% availability (excluding planned maintenance)</li>
                  <li><strong>Data Sync:</strong> Real-time synchronization within 30 seconds</li>
                  <li><strong>AI Accuracy:</strong> 96.3% vendor ordering accuracy guarantee</li>
                  <li><strong>Support Response:</strong> &lt;1 hour for critical issues</li>
                </ul>
              </div>
              <p>
                Failure to meet SLA metrics may result in service credits as outlined in your subscription agreement.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-4">
                7. Intellectual Property
              </h2>
              <ul className="list-disc list-inside space-y-2">
                <li>NEXOS retains all rights to the software, algorithms, and AI technology</li>
                <li>You retain ownership of your restaurant data and business information</li>
                <li>Limited license granted for business use during subscription term</li>
                <li>No rights to redistribute, resell, or sublicense the service</li>
                <li>Feedback and suggestions may be incorporated without compensation</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-4">
                8. Privacy & Data Protection
              </h2>
              <p className="mb-4">
                Your privacy is paramount. Our data practices are governed by our Privacy Policy, which includes:
              </p>
              <ul className="list-disc list-inside space-y-2">
                <li>Military-grade AES-256 encryption for all sensitive data</li>
                <li>GDPR and CCPA compliance</li>
                <li>Secure data processing and storage</li>
                <li>Limited data sharing only for service delivery</li>
                <li>Right to data portability and deletion</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-4">
                9. Limitation of Liability
              </h2>
              <p className="mb-4">
                <strong>To the maximum extent permitted by law:</strong>
              </p>
              <ul className="list-disc list-inside space-y-2">
                <li>NEXOS liability is limited to the amount paid in the 12 months preceding the claim</li>
                <li>We are not liable for indirect, consequential, or punitive damages</li>
                <li>Force majeure events (including third-party POS system outages) exclude liability</li>
                <li>Users are responsible for backup procedures and data recovery</li>
                <li>AI recommendations are advisory; final business decisions remain with users</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-4">
                10. Termination
              </h2>
              <h3 className="text-lg font-medium text-slate-700 dark:text-slate-300 mb-2">
                10.1 By User
              </h3>
              <ul className="list-disc list-inside space-y-2 mb-4">
                <li>Cancel subscription with 30 days written notice</li>
                <li>Access continues through current billing period</li>
                <li>Data export available for 90 days post-termination</li>
              </ul>

              <h3 className="text-lg font-medium text-slate-700 dark:text-slate-300 mb-2">
                10.2 By NEXOS
              </h3>
              <ul className="list-disc list-inside space-y-2">
                <li>Immediate termination for material breach of terms</li>
                <li>30 days notice for non-payment after grace period</li>
                <li>Refund of unused prepaid amounts (excluding setup fees)</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-4">
                11. Dispute Resolution
              </h2>
              <ul className="list-disc list-inside space-y-2">
                <li><strong>Governing Law:</strong> Laws of Delaware, United States</li>
                <li><strong>Arbitration:</strong> Binding arbitration for disputes over $10,000</li>
                <li><strong>Small Claims:</strong> Small claims court jurisdiction for amounts under $10,000</li>
                <li><strong>Venue:</strong> Wilmington, Delaware for all legal proceedings</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-4">
                12. Changes to Terms
              </h2>
              <p>
                We reserve the right to modify these Terms at any time. Material changes will be communicated 30 days in advance via email and website notice. Continued use constitutes acceptance of modified terms.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-4">
                13. Contact Information
              </h2>
              <div className="bg-slate-100 dark:bg-slate-700 p-4 rounded-lg">
                <p className="mb-2"><strong>NEXOS Legal Department</strong></p>
                <p className="mb-1">Email: <strong>legal@nexos.io</strong></p>
                <p className="mb-1">Support: <strong>support@nexos.io</strong></p>
                <p className="mb-1">Phone: <strong>1-800-NEXOS-AI</strong></p>
                <p>Address: <strong>2711 Centerville Road, Suite 400, Wilmington, DE 19808</strong></p>
              </div>
            </section>

            <section className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-700">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                These Terms of Service constitute the entire agreement between you and NEXOS regarding use of the Service. 
                For enterprise custom agreements or questions, contact our legal team.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}