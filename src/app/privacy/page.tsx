'use client';

import PublicPageLayout from '@/components/PublicPageLayout';

export default function PrivacyPage() {
  return (
    <PublicPageLayout title="Privacy Policy" subtitle="Last updated: March 1, 2025">
      <div className="bg-white border border-border-light rounded-2xl shadow-sm rounded-2xl p-8 md:p-10 space-y-8">
        <section>
          <h2 className="font-heading text-xl font-bold text-text-primary mb-3">1. Introduction</h2>
          <p className="text-text-secondary text-sm leading-relaxed">
            TradeAI India (&quot;we&quot;, &quot;our&quot;, &quot;us&quot;) is committed to protecting your privacy. This Privacy Policy
            explains how we collect, use, disclose, and safeguard your information when you use our platform.
            We comply with the Information Technology Act, 2000 and the Digital Personal Data Protection Act, 2023 (DPDPA).
          </p>
        </section>

        <section>
          <h2 className="font-heading text-xl font-bold text-text-primary mb-3">2. Information We Collect</h2>
          <div className="text-text-secondary text-sm leading-relaxed space-y-3">
            <div>
              <h3 className="text-text-primary font-semibold mb-1">Personal Information:</h3>
              <ul className="list-disc list-inside space-y-1 pl-2">
                <li>Name, email address, and phone number</li>
                <li>Company name and business details</li>
                <li>GSTIN, IEC code (for KYC verification)</li>
                <li>Payment information (processed by third-party payment processor)</li>
              </ul>
            </div>
            <div>
              <h3 className="text-text-primary font-semibold mb-1">Usage Information:</h3>
              <ul className="list-disc list-inside space-y-1 pl-2">
                <li>AI tool queries and results</li>
                <li>Platform usage patterns and preferences</li>
                <li>Device type, browser, and IP address</li>
                <li>Documents uploaded for verification (processed and not stored permanently)</li>
              </ul>
            </div>
          </div>
        </section>

        <section>
          <h2 className="font-heading text-xl font-bold text-text-primary mb-3">3. How We Use Your Information</h2>
          <div className="text-text-secondary text-sm leading-relaxed space-y-2">
            <p>We use collected information to:</p>
            <ul className="list-disc list-inside space-y-1 pl-2">
              <li>Provide, maintain, and improve our AI trade tools</li>
              <li>Process your queries and deliver accurate results</li>
              <li>Verify your identity through KYC processes</li>
              <li>Process payments and manage subscriptions</li>
              <li>Send important service updates and notifications</li>
              <li>Improve AI model accuracy and platform performance</li>
              <li>Detect and prevent fraud or unauthorized access</li>
              <li>Comply with legal obligations and government regulations</li>
            </ul>
          </div>
        </section>

        <section>
          <h2 className="font-heading text-xl font-bold text-text-primary mb-3">4. Data Storage & Security</h2>
          <div className="text-text-secondary text-sm leading-relaxed space-y-2">
            <p>We implement industry-standard security measures including:</p>
            <ul className="list-disc list-inside space-y-1 pl-2">
              <li>End-to-end encryption for data in transit (TLS 1.3)</li>
              <li>Encrypted storage for sensitive data at rest (AES-256)</li>
              <li>Regular security audits and vulnerability assessments</li>
              <li>Role-based access control for internal systems</li>
              <li>Data stored on servers located in India</li>
            </ul>
            <p>Uploaded documents are processed in memory and are not permanently stored on our servers unless you explicitly save them to your account.</p>
          </div>
        </section>

        <section>
          <h2 className="font-heading text-xl font-bold text-text-primary mb-3">5. Data Sharing & Disclosure</h2>
          <div className="text-text-secondary text-sm leading-relaxed space-y-2">
            <p>We do not sell your personal information. We may share data with:</p>
            <ul className="list-disc list-inside space-y-1 pl-2">
              <li><strong className="text-text-primary">Service Providers:</strong> Payment processors (Razorpay), cloud hosting, analytics</li>
              <li><strong className="text-text-primary">AI Partners:</strong> Anthropic (for AI processing — your data is not used to train their models)</li>
              <li><strong className="text-text-primary">Legal Requirements:</strong> When required by law, court order, or government authority</li>
              <li><strong className="text-text-primary">Marketplace:</strong> Your business name and KYC status are visible on marketplace listings you create</li>
            </ul>
          </div>
        </section>

        <section>
          <h2 className="font-heading text-xl font-bold text-text-primary mb-3">6. Your Rights (Under DPDPA)</h2>
          <div className="text-text-secondary text-sm leading-relaxed space-y-2">
            <p>As a data principal, you have the right to:</p>
            <ul className="list-disc list-inside space-y-1 pl-2">
              <li>Access your personal data held by us</li>
              <li>Correct inaccurate or incomplete data</li>
              <li>Erase your personal data (subject to legal retention requirements)</li>
              <li>Withdraw consent for data processing</li>
              <li>Nominate a person to exercise your rights in case of death or incapacity</li>
              <li>File a grievance with the Data Protection Board of India</li>
            </ul>
          </div>
        </section>

        <section>
          <h2 className="font-heading text-xl font-bold text-text-primary mb-3">7. Cookies & Tracking</h2>
          <p className="text-text-secondary text-sm leading-relaxed">
            We use essential cookies for authentication and session management. Analytics cookies (optional) help us
            understand platform usage. You can control cookie preferences through your browser settings. We do not use
            third-party advertising cookies.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-xl font-bold text-text-primary mb-3">8. Data Retention</h2>
          <p className="text-text-secondary text-sm leading-relaxed">
            We retain your personal data for as long as your account is active or as needed to provide services.
            Query logs are retained for 12 months for service improvement. After account deletion, personal data
            is removed within 90 days, except where retention is required by law (e.g., financial records under
            the Companies Act).
          </p>
        </section>

        <section>
          <h2 className="font-heading text-xl font-bold text-text-primary mb-3">9. Children&apos;s Privacy</h2>
          <p className="text-text-secondary text-sm leading-relaxed">
            TradeAI India is not intended for use by individuals under the age of 18. We do not knowingly collect
            personal information from children. If you believe a child has provided us with personal data, please
            contact us immediately.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-xl font-bold text-text-primary mb-3">10. Changes to This Policy</h2>
          <p className="text-text-secondary text-sm leading-relaxed">
            We may update this Privacy Policy periodically. We will notify you of material changes via email or
            platform notification. The &quot;Last Updated&quot; date at the top indicates the latest revision.
          </p>
        </section>

        <section className="pt-4 border-t border-border-light">
          <p className="text-text-secondary text-sm">
            For privacy-related inquiries, contact our Data Protection Officer at <span className="text-saffron">privacy@tradeai.in</span>
          </p>
        </section>
      </div>
    </PublicPageLayout>
  );
}
