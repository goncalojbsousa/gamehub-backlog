import Link from "next/link";
import { FaGamepad, FaChartLine, FaSearch, FaDollarSign, FaUsers, FaRocket, FaStar } from 'react-icons/fa';
import { SignInButton } from "@/src/components/sign-in-button";
import { Logo } from "./svg/logo";
import { useLanguage } from "@/src/context/languageContext";
import { useUser } from "@/src/context/userContext";


/**
 * Split a catalogue string on its **emphasis** markers.
 *
 * Odd indices are the emphasised runs; even ones are plain text. An unmatched
 * trailing marker is kept as literal text rather than swallowed, so a typo in
 * one translation shows up instead of silently bolding the rest of the line.
 */
export function emphasis(text: string): { text: string; bold: boolean }[] {
  const parts = text.split('**');
  const runs = parts.map((part, index) => ({ text: part, bold: index % 2 === 1 }));
  if (parts.length % 2 === 0) {
    // Unbalanced markers: render the whole string as plain text rather than
    // guessing where the emphasis was meant to end.
    return [{ text, bold: false }];
  }
  return runs.filter((run) => run.text !== '');
}

/**
 * The sign-in / open-backlog call to action plus the social-proof line.
 *
 * Extracted so both the (former) homepage hero and /about render the same
 * control from one place: it is the only element in the old introduction that
 * has to know about the session.
 */
export function IntroCallToAction() {
  const { t } = useLanguage();
  const { isAuthenticated, usernameSlug } = useUser();

  return (
    <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
      {isAuthenticated ? (
        <Link
          href={usernameSlug ? `/user/${usernameSlug}` : "/"}
          className="px-8 py-4 bg-color_reverse_sec text-color_main text-lg font-semibold rounded-xl hover:shadow-xl transform hover:-translate-y-1 transition duration-200 border-0"
        >
          {t('intro.openBacklog')}
        </Link>
      ) : (
        <SignInButton className="px-8 py-4 bg-color_reverse_sec text-color_main text-lg font-semibold rounded-xl hover:shadow-xl transform hover:-translate-y-1 transition duration-200 border-0" />
      )}
      <div className="flex items-center gap-2 text-color_text_sec">
        <FaRocket className="text-color_accent" />
        <span className="text-sm">{t('intro.joinGamers')}</span>
      </div>
    </div>
  );
}

/**
 * The six platform feature cards and the statistics panel.
 *
 * Moved off the homepage to /about: a Poki-style arcade homepage should open
 * on playable games, not on an explainer. The copy and the icons are unchanged
 * - only where they are rendered moved.
 */
export function IntroFeatures() {
  const { t } = useLanguage();

  const features = [
    {
      icon: <FaGamepad className="text-2xl" />,
      title: t('intro.f1Title'),
      text: t('intro.f1Text'),
      color: "bg-blue-500"
    },
    {
      icon: <FaChartLine className="text-2xl" />,
      title: t('intro.f2Title'),
      text: t('intro.f2Text'),
      color: "bg-green-600"
    },
    {
      icon: <FaSearch className="text-2xl" />,
      title: t('intro.f3Title'),
      text: t('intro.f3Text'),
      color: "bg-orange-600"
    },
    {
      icon: <FaDollarSign className="text-2xl" />,
      title: t('intro.f4Title'),
      text: t('intro.f4Text'),
      color: "bg-yellow-700"
    },
    {
      icon: <FaUsers className="text-2xl" />,
      title: t('intro.f5Title'),
      text: t('intro.f5Text'),
      color: "bg-purple-500"
    },
    {
      icon: <FaStar className="text-2xl" />,
      title: t('intro.f6Title'),
      text: t('intro.f6Text'),
      color: "bg-indigo-500"
    },
  ];

  return (
    <>
      {/* Features Grid - Platform capabilities overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
        {features.map((feature, index) => (
          <div
            key={index}
            className="group bg-color_sec rounded-xl p-6 shadow-lg hover:shadow-xl transition duration-300 transform hover:-translate-y-2 border border-border_detail"
          >
            <div className={`w-16 h-16 rounded-xl ${feature.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200`}>
              <div className="text-white">
                {feature.icon}
              </div>
            </div>
            <h3 className="text-xl font-bold text-color_text mb-3">
              {feature.title}
            </h3>
            <p className="text-color_text_sec leading-relaxed">
              {feature.text}
            </p>
          </div>
        ))}
      </div>

      {/* Statistics Section - Platform metrics and social proof */}
      <div className="bg-color_sec rounded-xl p-8 shadow-lg border border-border_detail">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          <div className="space-y-2">
            {/* No Game table exists in the DB (verified round 48) — the only real
                catalogue is the static arcade module; keep this in sync with it. */}
            <div className="text-3xl font-bold text-color_reverse_sec">444+</div>
            <div className="text-color_text_sec">{t('intro.gamesInDatabase')}</div>
          </div>
          <div className="space-y-2">
            <div className="text-3xl font-bold text-color_reverse_sec">24/7</div>
            <div className="text-color_text_sec">{t('intro.priceMonitoring')}</div>
          </div>
          <div className="space-y-2">
            <div className="text-3xl font-bold text-color_reverse_sec">{t('intro.free')}</div>
            <div className="text-color_text_sec">{t('intro.forever')}</div>
          </div>
        </div>
      </div>
    </>
  );
}

/**
 * IntroductionSection - the original homepage hero (wordmark, value proposition,
 * CTA, six cards, statistics).
 *
 * Kept as a single composed block for reuse, but the homepage no longer renders
 * it; the content lives on /about so the homepage opens on the games instead.
 */
export default function IntroductionSection() {
  const { t } = useLanguage();

  return (
    <div className="py-16">
      <div className="container mx-auto px-4 lg:px-8">
        {/* Hero Section - Main heading and call-to-action */}
        <div className="text-center mb-16">
          {/* Logo and branding */}
          <div className="flex justify-center mb-6">
            <Logo className="fill-color_icons h-20 w-auto" />
          </div>

          {/* The page heading, kept for structure and screen readers only. */}
          <h1 className="sr-only">{t('home.title')}</h1>

          {/* Value proposition subtitle: the "đáng chơi" to-do list definition. */}
          <p className="text-xl lg:text-2xl text-color_text_sec mb-8 max-w-4xl mx-auto leading-relaxed">
            {emphasis(t('intro.subtitle')).map((run, index) =>
              run.bold ? (
                <strong key={index} className="font-semibold text-color_text">
                  {run.text}
                </strong>
              ) : (
                <span key={index}>{run.text}</span>
              )
            )}
          </p>

          <IntroCallToAction />
        </div>

        <IntroFeatures />
      </div>
    </div>
  );
}
