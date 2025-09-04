import { useState } from "react";
import { Link } from "wouter";
import ContactForm from "@/components/ContactForm";

export default function Footer() {
  const [showContactForm, setShowContactForm] = useState(false);
  const [contactSubject, setContactSubject] = useState("");

  const handleContactClick = (subject: string) => {
    setContactSubject(subject);
    setShowContactForm(true);
  };

  return (
    <>
    <footer className="bg-slate-900 text-slate-300 py-8 mt-auto">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="col-span-1 md:col-span-2">
            <h3 className="text-xl font-bold text-white mb-4">NEXOS</h3>
            <p className="text-slate-400 mb-4 leading-relaxed">
              The world's first universal next-generation restaurant operating system. 
              Automate vendor ordering, eliminate manual processes, and integrate 
              with any POS system for complete operational efficiency.
            </p>
            <div className="text-sm text-slate-500">
              <p>Enterprise Restaurant Automation</p>
              <p>Military-Grade Security • 96.3% Intelligent Automation Accuracy</p>
            </div>
          </div>

          {/* Solutions */}
          <div>
            <h4 className="text-lg font-semibold text-white mb-4">Solutions</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/vendor-management" className="hover:text-cyan-400 transition-colors">Vendor Management</Link></li>
              <li><a href="#" className="hover:text-cyan-400 transition-colors">Intelligent Prep Lists</a></li>
              <li><a href="#" className="hover:text-cyan-400 transition-colors">POS Integration</a></li>
              <li><a href="#" className="hover:text-cyan-400 transition-colors">Automated Ordering</a></li>
              <li><a href="#" className="hover:text-cyan-400 transition-colors">Real-time Sync</a></li>
            </ul>
          </div>

          {/* Support & Legal */}
          <div>
            <h4 className="text-lg font-semibold text-white mb-4">Support</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/pricing" className="hover:text-cyan-400 transition-colors">Pricing</Link></li>
              <li><button onClick={() => handleContactClick("Support Request")} className="hover:text-cyan-400 transition-colors text-left">Contact Support</button></li>
              <li><a href="tel:1-800-NEXOS-PRO" className="hover:text-cyan-400 transition-colors">1-800-NEXOS-PRO</a></li>
              <li><button onClick={() => handleContactClick("Sales Inquiry")} className="hover:text-cyan-400 transition-colors text-left">Sales Team</button></li>
            </ul>
            
            <h4 className="text-lg font-semibold text-white mb-4 mt-6">Legal</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/privacy-policy" className="hover:text-cyan-400 transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms-of-service" className="hover:text-cyan-400 transition-colors">Terms of Service</Link></li>
              <li><button onClick={() => handleContactClick("Legal Inquiry")} className="hover:text-cyan-400 transition-colors text-left">Legal Inquiries</button></li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-slate-800 mt-8 pt-6">
          <div className="flex flex-col md:flex-row justify-between items-center text-sm text-slate-500">
            <div className="mb-4 md:mb-0">
              <p>&copy; 2025 NEXOS. All rights reserved.</p>
              <p className="text-xs mt-1">Enterprise restaurant automation platform serving 10,000+ locations worldwide.</p>
            </div>
            
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-xs">System Status: Operational</span>
              </div>
              <div className="text-xs">
                <span className="text-slate-400">Security:</span>
                <span className="text-green-400 font-medium ml-1">Military-Grade</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
    
    <ContactForm 
      open={showContactForm} 
      onClose={() => setShowContactForm(false)}
      source="Footer"
      defaultSubject={contactSubject}
    />
    </>
  );
}