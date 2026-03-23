'use client';

import PublicPageLayout from '@/components/PublicPageLayout';

export default function TermsPage() {
  return (
    <PublicPageLayout title="Terms of Service" subtitle="Last updated: March 1, 2025">
      <div className="bg-white border border-border-light rounded-2xl shadow-sm rounded-2xl p-8 md:p-10 space-y-8">
        <section>
          <h2 className="font-heading text-xl font-bold text-text-primary mb-3">1. Acceptance of Terms</h2>
          <p className="text-text-secondary text-sm leading-relaxed">
            By accessing or using TradeAI India (&quot;the Platform&quot;), you agree to be bound by these Terms of Service.
            If you do not agree to these terms, please do not use our services. These terms apply to all users,
            including visitors, registered users, and premium subscribers.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-xl font-bold text-text-primary mb-3">2. Description of Services</h2>
          <p className="text-text-secondary text-sm leading-relaxed">
            TradeAI India provides AI-powered tools for international trade operations including but not limited to:
            HS code classification, customs duty calculation, document verification, buyer/supplier matching,
            freight rate prediction, sanctions screening, and trade intelligence. Our services are designed to assist
            Indian importers, exporters, and customs house agents (CHAs).
          </p>
        </section>

        <section>
          <h2 className="font-heading text-xl font-bold text-text-primary mb-3">3. User Accounts</h2>
          <div className="text-text-secondary text-sm leading-relaxed space-y-2">
            <p>When you create an account, you agree to:</p>
            <ul className="list-disc list-inside space-y-1 pl-2">
              <li>Provide accurate, complete, and current information</li>
              <li>Maintain the security of your password and account</li>
              <li>Promptly update your information if it changes</li>
              <li>Accept responsibility for all activities under your account</li>
              <li>Not share your account credentials with third parties</li>
            </ul>
          </div>
        </section>

        <section>
          <h2 className="font-heading text-xl font-bold text-text-primary mb-3">4. AI-Generated Content Disclaimer</h2>
          <p className="text-text-secondary text-sm leading-relaxed">
            Our AI tools provide estimates, suggestions, and analysis based on available data. While we strive for
            accuracy, AI-generated results should be verified independently before making business decisions. TradeAI
            India is not a substitute for professional customs brokers, legal advisors, or chartered accountants.
            Confidence scores are provided with each result to indicate reliability.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-xl font-bold text-text-primary mb-3">5. Subscription & Payments</h2>
          <div className="text-text-secondary text-sm leading-relaxed space-y-2">
            <p>Paid plans are billed on a monthly or annual basis as selected. By subscribing, you agree that:</p>
            <ul className="list-disc list-inside space-y-1 pl-2">
              <li>Charges will recur on each billing cycle until cancelled</li>
              <li>You authorize us to charge your selected payment method</li>
              <li>Prices may change with 30 days prior notice</li>
              <li>Downgrades take effect at the end of the current billing cycle</li>
              <li>Unused queries do not roll over between billing periods</li>
            </ul>
          </div>
        </section>

        <section>
          <h2 className="font-heading text-xl font-bold text-text-primary mb-3">6. Acceptable Use</h2>
          <div className="text-text-secondary text-sm leading-relaxed space-y-2">
            <p>You agree not to:</p>
            <ul className="list-disc list-inside space-y-1 pl-2">
              <li>Use the Platform for any unlawful purpose or to violate trade sanctions</li>
              <li>Attempt to reverse-engineer, decompile, or extract our AI models</li>
              <li>Scrape, crawl, or automatically collect data from the Platform</li>
              <li>Upload malicious files, viruses, or harmful content</li>
              <li>Impersonate other users or provide false KYC information</li>
              <li>Use the Platform to facilitate money laundering or terrorist financing</li>
            </ul>
          </div>
        </section>

        <section>
          <h2 className="font-heading text-xl font-bold text-text-primary mb-3">7. Intellectual Property</h2>
          <p className="text-text-secondary text-sm leading-relaxed">
            All content, designs, logos, AI models, and software on TradeAI India are owned by us and protected by
            intellectual property laws. You retain ownership of data you upload. By using our services, you grant us
            a limited license to process your data solely for providing the requested services.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-xl font-bold text-text-primary mb-3">8. Limitation of Liability</h2>
          <p className="text-text-secondary text-sm leading-relaxed">
            To the maximum extent permitted by law, TradeAI India shall not be liable for any indirect, incidental,
            special, consequential, or punitive damages resulting from your use of the Platform. Our total liability
            for any claim shall not exceed the amount paid by you in the 12 months preceding the claim.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-xl font-bold text-text-primary mb-3">9. Governing Law</h2>
          <p className="text-text-secondary text-sm leading-relaxed">
            These Terms shall be governed by and construed in accordance with the laws of India. Any disputes shall
            be subject to the exclusive jurisdiction of the courts in Mumbai, Maharashtra.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-xl font-bold text-text-primary mb-3">10. Changes to Terms</h2>
          <p className="text-text-secondary text-sm leading-relaxed">
            We reserve the right to modify these terms at any time. We will notify users of material changes via
            email or platform notification at least 30 days before the changes take effect. Continued use of the
            Platform after changes constitutes acceptance of the revised terms.
          </p>
        </section>

        <section className="pt-4 border-t border-border-light">
          <p className="text-text-secondary text-sm">
            For questions about these Terms, contact us at <span className="text-saffron">legal@tradeai.in</span>
          </p>
        </section>
      </div>
    </PublicPageLayout>
  );
}
