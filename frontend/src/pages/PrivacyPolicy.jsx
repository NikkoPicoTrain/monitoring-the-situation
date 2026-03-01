import { useEffect } from 'react';
import './privacyPolicy.css';

export default function PrivacyPolicy({ onClose }) {
  // Close on Escape key
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose?.(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div className="privacy-overlay" onClick={onClose}>
      <div className="privacy-modal" onClick={(e) => e.stopPropagation()}>
        <div className="privacy-modal-header">
          <h1>Privacy Policy</h1>
          <button className="privacy-modal-close" onClick={onClose} aria-label="Close">&times;</button>
        </div>

        <div className="privacy-modal-body">
          <p className="privacy-updated">Last Updated: February 25th, 2026</p>

          <section>
            <h2>1. Introduction</h2>
            <p>
              Welcome to Monitr (&ldquo;Company,&rdquo; &ldquo;we,&rdquo; &ldquo;us,&rdquo; or &ldquo;our&rdquo;). This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website at <a href="https://monitr.xyz/">https://monitr.xyz/</a> and use our related application and services (collectively, the &ldquo;Services&rdquo;).
            </p>
            <p>This policy applies to users located in the United States, Canada, the European Union, and the United Kingdom.</p>
            <p>By using the Services, you agree to the terms of this Privacy Policy.</p>
          </section>

          <section>
            <h2>2. Age Restriction</h2>
            <p>
              Our Services are not directed to individuals under the age of 18, and we do not knowingly collect personal information from anyone under 18. If we learn we have collected such information, we will delete it promptly.
            </p>
          </section>

          <section>
            <h2>3. Information We Collect</h2>
            <p>We collect only limited personal information.</p>

            <h3>A. Personal Information You Provide</h3>
            <p>When you create an account, we may collect:</p>
            <ul>
              <li>Email address</li>
              <li>Username</li>
            </ul>
            <p>We do not collect sensitive personal information.</p>

            <h3>B. Social Login Information</h3>
            <p>You may register or log in using third-party services such as:</p>
            <ul>
              <li>Facebook</li>
              <li>Google</li>
              <li>Other social media providers</li>
            </ul>
            <p>
              When you do so, we receive only the information necessary to create your account (such as email and username) as permitted by your social login settings.
            </p>

            <h3>C. Derivative and Automatically Collected Data</h3>
            <p>We and our analytics providers (including Google Analytics) automatically collect certain information, such as:</p>
            <ul>
              <li>Log and usage data</li>
              <li>Device information</li>
              <li>Approximate location data</li>
              <li>Pages viewed and interactions</li>
              <li>Referring URLs</li>
            </ul>
            <p>This information is collected through cookies, web beacons, and similar technologies.</p>

            <h3>D. User-Generated Content</h3>
            <p>
              Users may upload content to the platform. Any content you choose to upload may be visible to other users depending on platform functionality.
            </p>
            <p>Please do not upload personal or sensitive information you do not wish to be shared.</p>
          </section>

          <section>
            <h2>4. Technologies We Use</h2>
            <p>We use:</p>
            <ul>
              <li>Cookies (generic functionality, analytics, and preferences)</li>
              <li>Web beacons and pixels</li>
              <li>Google Analytics</li>
              <li>Google Maps APIs (planned or in use)</li>
              <li>Other Google APIs as needed for service functionality</li>
            </ul>
            <p>You can control cookies through your browser settings.</p>
          </section>

          <section>
            <h2>5. How We Use Your Information</h2>
            <p>We use your information to:</p>
            <ul>
              <li>Create and manage your account</li>
              <li>Provide and maintain the Services</li>
              <li>Analyze usage trends</li>
              <li>Improve platform performance</li>
              <li>Display non-affiliated third-party advertisements</li>
              <li>Ensure security and prevent abuse</li>
            </ul>

            <h3>Legal Basis (EEA/UK Users)</h3>
            <p>For users in the EU and UK, our primary legal basis is:</p>
            <p><strong>Legitimate Interests</strong>, including:</p>
            <ul>
              <li>Understanding user behavior and trends</li>
              <li>Improving our Services</li>
              <li>Supporting targeted advertising</li>
              <li>Maintaining platform security</li>
            </ul>
          </section>

          <section>
            <h2>6. Disclosure of Information</h2>

            <h3>We DO disclose derivative data</h3>
            <p>We may share derivative, aggregated, or analytics data with third-party service providers such as Google Analytics.</p>

            <h3>We DO NOT sell personal information</h3>
            <p>We do not sell your personal information.</p>

            <h3>We DO NOT share personal user data with:</h3>
            <ul>
              <li>Affiliates</li>
              <li>Business partners</li>
            </ul>

            <h3>Third-Party Advertisers</h3>
            <p>
              Our website contains non-affiliated third-party advertisements. These advertisers may use cookies or similar technologies to collect information about your interactions with ads. We do not control their data practices.
            </p>
          </section>

          <section>
            <h2>7. Data Retention</h2>
            <p>We retain your personal information for as long as your account remains active.</p>
            <p>
              If you delete your account, we will delete or anonymize your personal information within a reasonable time, unless retention is required by law.
            </p>
          </section>

          <section>
            <h2>8. Account Deletion</h2>
            <p>You may delete your account at any time by:</p>
            <ul>
              <li>Logging into your account settings and updating your user account.</li>
            </ul>
            <p>If you need assistance, contact us using the information below.</p>
          </section>

          <section>
            <h2>9. International Data Transfers</h2>
            <p>
              Because we serve users in the United States, Canada, the EU, and the UK, your information may be transferred to and processed in countries outside your jurisdiction, including the United States.
            </p>
            <p>Where required, we rely on appropriate safeguards for such transfers.</p>
          </section>

          <section>
            <h2>10. Your Privacy Rights</h2>
            <p>
              Depending on your location (including California, other U.S. states, Canada, the EU, and the UK), you may have the right to:
            </p>
            <ul>
              <li>Access your personal data</li>
              <li>Correct inaccurate data</li>
              <li>Delete your data</li>
              <li>Object to certain processing</li>
              <li>Restrict processing</li>
              <li>Data portability (EU/UK where applicable)</li>
            </ul>
            <p>To exercise your rights, contact us at the email below.</p>
          </section>

          <section>
            <h2>11. Security</h2>
            <p>
              We implement reasonable administrative, technical, and organizational safeguards to protect your information. However, no system is completely secure, and we cannot guarantee absolute security.
            </p>
          </section>

          <section>
            <h2>12. Cookies Policy (Summary)</h2>
            <p>We use cookies for:</p>
            <ul>
              <li>Essential site functionality</li>
              <li>Analytics</li>
              <li>Preferences</li>
              <li>Advertising support</li>
            </ul>
            <p>You may disable cookies in your browser, but some features of the Services may not function properly.</p>
          </section>

          <section>
            <h2>13. Changes to This Privacy Policy</h2>
            <p>
              We may update this Privacy Policy from time to time. We will update the &ldquo;Last Updated&rdquo; date when changes occur. Continued use of the Services after changes constitutes acceptance of the revised policy.
            </p>
          </section>

          <section>
            <h2>14. Contact Us</h2>
            <p>If you have questions about this Privacy Policy, contact us at:</p>
            <ul className="privacy-contact-list">
              <li><strong>Website:</strong> <a href="https://monitr.xyz/">https://monitr.xyz/</a></li>
              <li><strong>Email:</strong> <a href="mailto:situation@monitr.xyz">situation@monitr.xyz</a></li>
            </ul>
          </section>

          <aside className="privacy-disclaimer">
            <p>
              <strong>Important:</strong> This template is provided for general informational purposes and should be reviewed by qualified legal counsel to ensure compliance with applicable laws.
            </p>
          </aside>
        </div>

        <div className="privacy-modal-footer">
          <span>&copy; {new Date().getFullYear()} Monitr. All rights reserved.</span>
        </div>
      </div>
    </div>
  );
}
