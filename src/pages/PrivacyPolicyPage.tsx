import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { LogoMark } from '../components/LogoMark';

interface PrivacyPolicyPageProps {
  onBackHome: () => void;
}

export function PrivacyPolicyPage({ onBackHome }: PrivacyPolicyPageProps) {
  return (
    <div className="min-h-screen bg-[#070A12] text-slate-100 px-4 py-10 sm:py-14">
      <div className="max-w-3xl mx-auto space-y-6">
        <header className="flex items-center justify-between gap-4 pb-4 border-b border-slate-800/90">
          <div className="flex items-center gap-3">
            <LogoMark className="w-10 h-10" />
            <div>
              <p className="font-display text-base font-bold tracking-[0.06em] text-white">
                WINTER HUNTER
              </p>
              <p className="font-mono text-[11px] text-[#38BDF8]">Privacy Policy</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0E1422] hover:bg-[#141C2F] border border-slate-700/80 text-xs font-medium text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </button>
        </header>

        <main className="surface-card rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
              Winter Hunter Automation
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Privacy Policy
            </h1>
            <p className="font-mono text-xs text-slate-400">Last updated: December 21, 2026</p>
          </div>

          <div className="space-y-5 text-sm text-slate-300 leading-relaxed">
            <section className="space-y-2">
              <h2 className="font-display text-base font-semibold text-white">
                1. Purpose of This Application
              </h2>
              <p>
                Winter Hunter Automation is a seasonal Pinterest publishing and affiliate link
                management tool built to organize product prompts, schedule pins, and provide
                transparent redirect pages to Amazon.in product listings.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display text-base font-semibold text-white">
                2. Pinterest API &amp; Authorization
              </h2>
              <p>
                When connected via Pinterest OAuth, Winter Hunter Automation accesses only the
                scopes authorized by the account owner (such as creating pins and reading board
                lists/metrics) solely to schedule and publish curated product pins. Access tokens
                are never shared with third parties or sold.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display text-base font-semibold text-white">
                3. Amazon Associates Disclosure
              </h2>
              <p>
                Winter Hunter participates in the Amazon Services LLC Associates Program (Amazon.in),
                an affiliate advertising program designed to provide a means to earn advertising
                fees by linking to Amazon.in. All bridge pages under <code className="font-mono text-[#38BDF8]">/go/*</code>{' '}
                display a clear disclosure prior to redirecting visitors to Amazon.in.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display text-base font-semibold text-white">
                4. Data Storage &amp; Analytics
              </h2>
              <p>
                Campaign records (seasons, product slugs, pin schedules, settings, and manual
                weekly revenue logs) are stored in Google Firebase Firestore. Basic anonymized
                traffic metrics may be collected via Firebase Analytics to monitor page load
                reliability. We do not sell, rent, or trade personal visitor information.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display text-base font-semibold text-white">
                5. Third-Party Links
              </h2>
              <p>
                Redirect links take visitors directly to Amazon.in. Please review Amazon India&apos;s
                own privacy notice for information on how they handle shopping and cookie data.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display text-base font-semibold text-white">
                6. Contact &amp; Data Deletion
              </h2>
              <p>
                Account owners may revoke Pinterest access at any time from their Pinterest account
                settings. For privacy questions or data removal requests, contact the Winter Hunter
                Automation administrator via the project&apos;s registered developer app listing.
              </p>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
