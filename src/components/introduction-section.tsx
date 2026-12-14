import Image from "next/image";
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
function emphasis(text: string): { text: string; bold: boolean }[] {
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
 * IntroductionSection component - Landing page hero section
 * Displays the main value proposition and features of the Game9K platform
 * Includes hero content, feature grid, and statistics section
 * 
 * @returns JSX element representing the complete introduction section
 */
export default function IntroductionSection() {
  const { t } = useLanguage();
  // The hero renders for every visitor now, so the call to action has to know
  // whether "sign in" is still the right thing to ask for.
  const { isAuthenticated, usernameSlug } = useUser();

  // Feature definitions for the platform capabilities
  // Each feature includes an icon, title, description, and color theme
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
      color: "bg-green-500"
    },
    {
      icon: <FaSearch className="text-2xl" />,
      title: t('intro.f3Title'),
      text: t('intro.f3Text'),
      color: "bg-orange-500"
    },
    {
      icon: <FaDollarSign className="text-2xl" />,
      title: t('intro.f4Title'),
      text: t('intro.f4Text'),
      color: "bg-yellow-500"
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
    <div className="py-16">
      <div className="container mx-auto px-4 lg:px-8">
        {/* Hero Section - Main heading and call-to-action */}
        <div className="text-center mb-16">
          {/* Logo and branding */}
          <div className="flex justify-center mb-6">
            {/* Wordmark, not the tile: "GAME" takes the theme ink and "9K" the
                --logo-accent violet, so the two-tone split is the first thing
                on the page. It is now the only place the name is written here:
                the single-colour "Game9K" heading that used to sit under it
                said the same word twice and pushed everything else down. The
                name is still announced to assistive tech - by the SVG's own
                aria-label, and by the visually hidden h1 below. */}
            <Logo className="fill-color_icons h-20 w-auto" />
          </div>

          {/* The page heading, kept for structure and screen readers only. A
              page still needs exactly one h1; it just does not need to be a
              second copy of the wordmark on screen. */}
          <h1 className="sr-only">{t('home.title')}</h1>

          {/* Value proposition subtitle: the "đáng chơi" to-do list definition.
              The catalogue marks emphasis with **pairs**; we split on them and
              wrap the inner runs in <strong>. No HTML is injected, so a
              translation can never smuggle markup into the page. */}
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
          
          {/* Call-to-action buttons and social proof */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            {/* Primary action: sign in for a visitor, straight to the backlog
                for someone who already has an account. */}
            {isAuthenticated ? (
              <Link
                href={usernameSlug ? `/user/${usernameSlug}` : "/"}
                className="px-8 py-4 bg-color_reverse_sec text-color_main text-lg font-semibold rounded-xl hover:shadow-xl transform hover:-translate-y-1 transition-all duration-200 border-0"
              >
                {t('intro.openBacklog')}
              </Link>
            ) : (
              <SignInButton className="px-8 py-4 bg-color_reverse_sec text-color_main text-lg font-semibold rounded-xl hover:shadow-xl transform hover:-translate-y-1 transition-all duration-200 border-0" />
            )}
            {/* Social proof indicator */}
            <div className="flex items-center gap-2 text-color_text_sec">
              <FaRocket className="text-color_accent" />
              <span className="text-sm">{t('intro.joinGamers')}</span>
            </div>
          </div>
        </div>

        {/* Features Grid - Platform capabilities overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {/* Render each feature as a card */}
          {features.map((feature, index) => (
            <div 
              key={index} 
              className="group bg-color_sec rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border border-border_detail"
            >
              {/* Feature icon with color-coded background */}
              <div className={`w-16 h-16 rounded-xl ${feature.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200`}>
                <div className="text-white">
                  {feature.icon}
                </div>
              </div>
              
              {/* Feature title */}
              <h3 className="text-xl font-bold text-color_text mb-3">
                {feature.title}
              </h3>
              
              {/* Feature description */}
              <p className="text-color_text_sec leading-relaxed">
                {feature.text}
              </p>
            </div>
          ))}
        </div>

        {/* Statistics Section - Platform metrics and social proof */}
        <div className="bg-color_sec rounded-xl p-8 shadow-lg border border-border_detail">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            {/* Games database size */}
            <div className="space-y-2">
              <div className="text-3xl font-bold text-color_reverse_sec">300K+</div>
              <div className="text-color_text_sec">{t('intro.gamesInDatabase')}</div>
            </div>
            {/* Service availability */}
            <div className="space-y-2">
              <div className="text-3xl font-bold text-color_reverse_sec">24/7</div>
              <div className="text-color_text_sec">{t('intro.priceMonitoring')}</div>
            </div>
            {/* Pricing model */}
            <div className="space-y-2">
              <div className="text-3xl font-bold text-color_reverse_sec">{t('intro.free')}</div>
              <div className="text-color_text_sec">{t('intro.forever')}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}