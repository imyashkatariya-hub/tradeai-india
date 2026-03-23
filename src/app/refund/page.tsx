'use client';

import PublicPageLayout from '@/components/PublicPageLayout';
import Link from 'next/link';
import { CheckCircle } from 'lucide-react';

export default function RefundPage() {
  return (
    <PublicPageLayout title="Refund Policy" subtitle="Last updated: March 1, 2025">
      <div className="bg-white border border-border-light rounded-2xl shadow-sm rounded-2xl p-8 md:p-10 space-y-8">
        <section>
          <h2 className="font-heading text-xl font-bold text-text-primary mb-3">1. Our Guarantee</h2>
          <p className="text-text-secondary text-sm leading-relaxed">
            At TradeAI India, we want you to be completely satisfied with our services. We offer a
            <strong className="text-saffron"> 7-day money-back guarantee</strong> on all paid subscription plans.
            If you&apos;re not satisfied within the first 7 days of purchase, we&apos;ll process a full refund.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-xl font-bold text-text-primary mb-3">2. Eligible Refund Scenarios</h2>
          <div className="text-text-secondary text-sm leading-relaxed space-y-2">
            <p>You are eligible for a refund in the following cases:</p>
            <ul className="space-y-2 pl-2">
              {[
                'Within 7 days of initial subscription purchase',
                'Service was unavailable for more than 48 consecutive hours',
                'You were charged incorrectly or billed after cancellation',
                'Duplicate charges on your payment method',
                'Technical issues that prevented you from using the platform',
              ].map(item => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle size={14} className="text-green-light flex-shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section>
          <h2 className="font-heading text-xl font-bold text-text-primary mb-3">3. Non-Refundable Items</h2>
          <div className="text-text-secondary text-sm leading-relaxed space-y-2">
            <p>The following are not eligible for refunds:</p>
            <ul className="list-disc list-inside space-y-1 pl-2">
              <li>Subscriptions cancelled after the 7-day guarantee period</li>
              <li>Partial month charges for mid-cycle cancellations (service continues until period end)</li>
              <li>Free trial conversions where no payment was made</li>
              <li>API overuse charges for Enterprise plans (as per custom agreement)</li>
              <li>Account termination due to Terms of Service violations</li>
            </ul>
          </div>
        </section>

        <section>
          <h2 className="font-heading text-xl font-bold text-text-primary mb-3">4. How to Request a Refund</h2>
          <div className="text-text-secondary text-sm leading-relaxed space-y-3">
            <p>To request a refund, follow these steps:</p>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <span className="w-7 h-7 rounded-full bg-saffron/10 border border-saffron/20 flex items-center justify-center flex-shrink-0 text-saffron text-xs font-bold">1</span>
                <div>
                  <p className="text-text-primary font-medium">Email Us</p>
                  <p>Send a refund request to <span className="text-saffron">billing@tradeai.in</span> with your registered email and reason for refund.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-7 h-7 rounded-full bg-saffron/10 border border-saffron/20 flex items-center justify-center flex-shrink-0 text-saffron text-xs font-bold">2</span>
                <div>
                  <p className="text-text-primary font-medium">Review</p>
                  <p>Our team will review your request within 2 business days and contact you if additional information is needed.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-7 h-7 rounded-full bg-saffron/10 border border-saffron/20 flex items-center justify-center flex-shrink-0 text-saffron text-xs font-bold">3</span>
                <div>
                  <p className="text-text-primary font-medium">Processing</p>
                  <p>Approved refunds are processed within 5-7 business days. The refund will be credited to your original payment method.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section>
          <h2 className="font-heading text-xl font-bold text-text-primary mb-3">5. Refund Timelines</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border-light">
                  <th className="text-left text-text-primary font-semibold py-3 pr-4">Payment Method</th>
                  <th className="text-left text-text-primary font-semibold py-3">Processing Time</th>
                </tr>
              </thead>
              <tbody className="text-text-secondary">
                <tr className="border-b border-border-light">
                  <td className="py-3 pr-4">UPI</td>
                  <td className="py-3">2-3 business days</td>
                </tr>
                <tr className="border-b border-border-light">
                  <td className="py-3 pr-4">Credit/Debit Card</td>
                  <td className="py-3">5-7 business days</td>
                </tr>
                <tr className="border-b border-border-light">
                  <td className="py-3 pr-4">Net Banking</td>
                  <td className="py-3">5-7 business days</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4">Wire Transfer</td>
                  <td className="py-3">7-10 business days</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2 className="font-heading text-xl font-bold text-text-primary mb-3">6. Cancellation Policy</h2>
          <p className="text-text-secondary text-sm leading-relaxed">
            You can cancel your subscription at any time from the Settings page in your dashboard. When you cancel:
          </p>
          <ul className="list-disc list-inside space-y-1 pl-2 text-text-secondary text-sm mt-2">
            <li>Your access continues until the end of the current billing period</li>
            <li>No further charges will be made</li>
            <li>Your data is retained for 90 days after cancellation</li>
            <li>You can reactivate your subscription anytime within 90 days</li>
          </ul>
        </section>

        <section>
          <h2 className="font-heading text-xl font-bold text-text-primary mb-3">7. Dispute Resolution</h2>
          <p className="text-text-secondary text-sm leading-relaxed">
            If you are unsatisfied with our refund decision, you may escalate the matter to our Customer Support
            Manager. We aim to resolve all disputes amicably. For unresolved payment disputes, you may contact your
            payment provider or the relevant consumer forum.
          </p>
        </section>

        <section className="pt-4 border-t border-border-light">
          <p className="text-text-secondary text-sm">
            For billing inquiries, contact us at <span className="text-saffron">billing@tradeai.in</span> or visit
            our <Link href="/contact" className="text-saffron hover:underline">Contact page</Link>.
          </p>
        </section>
      </div>
    </PublicPageLayout>
  );
}
