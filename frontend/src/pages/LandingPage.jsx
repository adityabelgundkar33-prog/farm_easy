import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  CheckIcon,
  CloseIcon,
  EquipmentIcon,
  InfoColumnsIcon,
  ListIcon,
  MenuIcon,
  PhoneIcon,
  SchemesGridIcon,
  SunIcon,
  UsersIcon,
} from '../components/Icons';
import landingHeroImage from '../assets/landing/home-hero.png';
import landingAboutImage from '../assets/landing/about-community.png';
import landingRentalImage from '../assets/landing/rental.jpg';
import landingWeatherImage from '../assets/landing/weather.jpg';
import landingBookingImage from '../assets/landing/booking_schedule.jpg';
import landingSchemesImage from '../assets/landing/government_scheme.jpg';
import landingLabourImage from '../assets/landing/labour.jpg';
import landingInfoImage from '../assets/landing/information_hub.jpg';

const navItems = [
  { label: 'Home', id: 'home' },
  { label: 'About Us', id: 'about' },
  { label: 'Services', id: 'services' },
  { label: 'How It Works', id: 'how-it-works' },
  { label: 'Contact Us', id: 'contact' },
];

const services = [
  {
    name: 'Rental',
    description: 'Discover agricultural equipment available for rental in and around your area.',
    route: 'rental-services',
    image: landingRentalImage,
    icon: EquipmentIcon,
  },
  {
    name: 'Weather',
    description: 'Check useful weather information to plan daily farming activities.',
    route: 'weather',
    image: landingWeatherImage,
    icon: SunIcon,
  },
  {
    name: 'Booking & Schedule',
    description: 'Manage existing bookings and keep important farming schedules organised.',
    route: 'bookings',
    image: landingBookingImage,
    icon: ListIcon,
  },
  {
    name: 'Government Scheme',
    description: 'Explore scheme details, eligibility conditions and required documents.',
    route: 'govt-schemes',
    image: landingSchemesImage,
    icon: SchemesGridIcon,
  },
  {
    name: 'Labour',
    description: 'Access agricultural labour-related services and find suitable support.',
    route: 'labor-services',
    image: landingLabourImage,
    icon: UsersIcon,
  },
  {
    name: 'Information Hub',
    description: 'Find practical agricultural information and useful farming resources.',
    route: 'info-hub',
    image: landingInfoImage,
    icon: InfoColumnsIcon,
  },
];

const steps = [
  {
    number: '01',
    title: 'Visit FarmEasy',
    description: 'Open the platform to view farming services and useful information.',
  },
  {
    number: '02',
    title: 'Register or log in',
    description: 'Create an account or log in to access the existing FarmEasy tools.',
  },
  {
    number: '03',
    title: 'Explore available services',
    description: 'Browse equipment, weather, labour, schemes and farming resources.',
  },
  {
    number: '04',
    title: 'Select and use a service',
    description: 'Choose what you need and continue through the related module.',
  },
];

export default function LandingPage() {
  const { navigate } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    const sections = navItems
      .map((item) => document.getElementById(item.id))
      .filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target?.id) setActiveSection(visible.target.id);
      },
      { rootMargin: '-25% 0px -65% 0px', threshold: [0, 0.1, 0.5] }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  const scrollToSection = (id) => {
    setMobileOpen(false);
    setActiveSection(id);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-farm-canvas text-farm-text">
      <header className="fixed inset-x-0 top-0 z-50 border-b border-farm-sageBorder/90 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-[72px] max-w-[1180px] items-center justify-between px-5 sm:px-7 lg:px-8">
          <button
            type="button"
            onClick={() => scrollToSection('home')}
            className="flex items-center gap-2.5 text-left"
            aria-label="FarmEasy home"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-farm-green text-lg font-bold text-white">
              F
            </span>
            <span className="text-[19px] font-bold tracking-[-0.02em] text-farm-greenDark">
              FarmEasy
            </span>
          </button>

          <nav className="hidden items-center gap-7 lg:flex" aria-label="Landing navigation">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className={`relative py-2 text-[13.5px] font-semibold transition-colors ${
                  activeSection === item.id
                    ? 'text-farm-green'
                    : 'text-farm-body hover:text-farm-green'
                }`}
              >
                {item.label}
                {activeSection === item.id && (
                  <span className="absolute inset-x-0 -bottom-[18px] h-0.5 rounded-full bg-farm-green" />
                )}
              </button>
            ))}
          </nav>

          <div className="hidden items-center gap-2.5 lg:flex">
            <button type="button" onClick={() => navigate('login')} className="fe-btn-outline px-4 py-2">
              Login
            </button>
            <button type="button" onClick={() => navigate('register')} className="fe-btn-primary px-4 py-2">
              Register
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-farm-cardBorder text-farm-green lg:hidden"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t border-farm-sageBorder bg-white px-5 py-4 lg:hidden">
            <nav className="mx-auto flex max-w-[1180px] flex-col" aria-label="Mobile landing navigation">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className={`rounded-lg px-3 py-3 text-left text-sm font-semibold ${
                    activeSection === item.id
                      ? 'bg-farm-sageActive text-farm-greenDark'
                      : 'text-farm-body'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-farm-sageBorder pt-4">
                <button type="button" onClick={() => navigate('login')} className="fe-btn-outline">
                  Login
                </button>
                <button type="button" onClick={() => navigate('register')} className="fe-btn-primary">
                  Register
                </button>
              </div>
            </nav>
          </div>
        )}
      </header>

      <main>
        <section id="home" className="scroll-mt-[72px] pt-[72px]">
          <div className="mx-auto grid min-h-[590px] max-w-[1180px] items-center gap-10 px-5 py-12 sm:px-7 lg:grid-cols-[0.88fr_1.12fr] lg:px-8 lg:py-16">
            <div className="max-w-[520px]">
              <p className="mb-5 text-[12px] font-bold uppercase tracking-[0.16em] text-farm-green">
                The FarmEasy
              </p>
              <h1 className="text-[42px] font-bold leading-[1.08] tracking-[-0.045em] text-farm-text sm:text-[54px] lg:text-[62px]">
                Simplifying Farming,
                <span className="block text-farm-green">Empowering Farmers</span>
              </h1>
              <p className="mt-6 max-w-[500px] text-[16px] leading-7 text-farm-muted">
                Bringing essential farming services, agricultural information and useful resources together in one convenient platform for farmers.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => scrollToSection('services')}
                  className="fe-btn-primary h-12 px-6"
                >
                  Explore Services
                  <ArrowRightIcon className="ml-2 h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('register')}
                  className="fe-btn-outline h-12 px-6"
                >
                  Get Started
                </button>
              </div>
            </div>

            <div className="relative">
              <div className="overflow-hidden rounded-[18px] border border-farm-sageBorder bg-farm-sageBg shadow-[0_18px_50px_rgba(47,93,52,0.12)]">
                <img
                  src={landingHeroImage}
                  alt="Farmers working together among agricultural crops"
                  className="h-[360px] w-full object-cover sm:h-[460px]"
                />
              </div>
              <div className="absolute bottom-5 left-5 hidden max-w-[230px] rounded-xl border border-white/70 bg-white px-5 py-4 shadow-lg sm:block">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-farm-muted">
                  One platform
                </p>
                <p className="mt-1 text-[15px] font-bold text-farm-greenDark">
                  Practical support for farming
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="about" className="scroll-mt-[72px] border-y border-farm-sageBorder bg-white">
          <div className="mx-auto grid max-w-[1180px] gap-10 px-5 py-16 sm:px-7 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-24">
            <div className="order-2 lg:order-1">
              <img
                src={landingAboutImage}
                alt="Indian farmers working together in a green paddy field"
                className="h-[330px] w-full rounded-[16px] border border-farm-sageBorder object-cover sm:h-[430px]"
              />
            </div>
            <div className="order-1 lg:order-2 lg:pl-8">
              <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-farm-green">About FarmEasy</p>
              <h2 className="mt-4 max-w-[520px] text-[34px] font-bold leading-[1.16] tracking-[-0.035em] text-farm-text sm:text-[42px]">
                Supporting Farmers Through Simpler Access to Services
              </h2>
              <p className="mt-5 text-[15.5px] leading-7 text-farm-muted">
                FarmEasy brings different farming-related services and information together in one simple platform. It helps farmers spend less time searching across separate sources and more time managing their work.
              </p>
              <p className="mt-4 text-[15.5px] leading-7 text-farm-muted">
                The platform focuses on agricultural equipment access, weather information, booking and scheduling, government scheme information, agricultural labour services and useful farming resources.
              </p>
            </div>
          </div>
        </section>

        <section id="services" className="scroll-mt-[72px] bg-farm-canvas">
          <div className="mx-auto max-w-[1180px] px-5 py-16 sm:px-7 lg:px-8 lg:py-24">
            <div className="max-w-[620px]">
              <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-farm-green">Our Services</p>
              <h2 className="mt-4 text-[34px] font-bold leading-[1.16] tracking-[-0.035em] sm:text-[42px]">
                Explore Our Farming Services
              </h2>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((service) => {
                const Icon = service.icon;
                return (
                  <article
                    key={service.route}
                    className="group overflow-hidden rounded-[14px] border border-farm-cardBorder bg-white transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-1 hover:border-farm-sageBorder hover:shadow-[0_14px_34px_rgba(47,93,52,0.10)]"
                  >
                    <div className="h-[190px] overflow-hidden bg-farm-sageBg">
                      <img
                        src={service.image}
                        alt={service.name}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                    </div>
                    <div className="p-5">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-farm-sageBg text-farm-green">
                          <Icon className="h-[18px] w-[18px]" />
                        </span>
                        <h3 className="text-[17px] font-bold">{service.name}</h3>
                      </div>
                      <p className="mt-3 min-h-[72px] text-[13.5px] leading-6 text-farm-muted">
                        {service.description}
                      </p>
                      <button
                        type="button"
                        onClick={() => navigate(service.route)}
                        className="mt-3 inline-flex items-center text-[13.5px] font-bold text-farm-green hover:text-farm-greenDark"
                      >
                        Explore More
                        <ArrowUpRightIcon className="ml-1.5 h-4 w-4" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="scroll-mt-[72px] border-y border-farm-sageBorder bg-white">
          <div className="mx-auto max-w-[1180px] px-5 py-16 sm:px-7 lg:px-8 lg:py-24">
            <div className="text-center">
              <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-farm-green">How It Works</p>
              <h2 className="mt-4 text-[34px] font-bold tracking-[-0.035em] sm:text-[42px]">
                Getting Started Is Simple
              </h2>
            </div>
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((step, index) => (
                <div key={step.number} className="relative">
                  {index < steps.length - 1 && (
                    <div className="absolute left-[65%] top-8 hidden h-px w-[70%] bg-farm-sageBorder lg:block" />
                  )}
                  <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full border border-farm-sageBorder bg-farm-sageBg text-[16px] font-bold text-farm-green">
                    {step.number}
                  </div>
                  <h3 className="mt-5 text-[17px] font-bold">{step.title}</h3>
                  <p className="mt-2 text-[13.5px] leading-6 text-farm-muted">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-farm-canvas">
          <div className="mx-auto grid max-w-[1180px] gap-10 px-5 py-16 sm:px-7 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:px-8 lg:py-24">
            <div>
              <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-farm-green">Why FarmEasy</p>
              <h2 className="mt-4 text-[34px] font-bold leading-[1.16] tracking-[-0.035em] sm:text-[42px]">
                Why Choose FarmEasy?
              </h2>
              <p className="mt-5 max-w-[480px] text-[15.5px] leading-7 text-farm-muted">
                Keep important farming services and resources in one accessible place, with clear links to the tools you need.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                'Different farming services in one place',
                'Convenient access to agricultural resources',
                'Easier discovery of equipment and labour',
                'Access to weather information',
                'Information about government schemes',
                'A simple and accessible interface',
              ].map((benefit) => (
                <div
                  key={benefit}
                  className="flex min-h-[78px] items-start gap-3 rounded-[12px] border border-farm-cardBorder bg-white px-4 py-4"
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-farm-sageBg text-farm-green">
                    <CheckIcon className="h-4 w-4" />
                  </span>
                  <p className="text-[13.5px] font-semibold leading-5 text-farm-body">{benefit}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-5 pb-16 sm:px-7 lg:px-8 lg:pb-24">
          <div className="mx-auto flex max-w-[1180px] flex-col items-start justify-between gap-7 rounded-[18px] bg-farm-green px-7 py-10 text-white sm:px-10 lg:flex-row lg:items-center lg:px-12 lg:py-12">
            <div>
              <h2 className="max-w-[650px] text-[30px] font-bold leading-[1.18] tracking-[-0.03em] sm:text-[38px]">
                Make Your Farming Journey Easier with FarmEasy
              </h2>
              <p className="mt-3 text-[14.5px] leading-6 text-white/80">
                Discover useful farming services and information through one convenient platform.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('register')}
              className="h-12 shrink-0 rounded-lg bg-white px-6 text-sm font-bold text-farm-green transition-colors hover:bg-farm-sageLight"
            >
              Join FarmEasy
            </button>
          </div>
        </section>
      </main>

      <footer id="contact" className="scroll-mt-[72px] border-t border-farm-sageBorder bg-white">
        <div className="mx-auto max-w-[1180px] px-5 py-12 sm:px-7 lg:px-8">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_1fr]">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-farm-green text-lg font-bold text-white">F</span>
                <span className="text-[19px] font-bold text-farm-greenDark">FarmEasy</span>
              </div>
              <p className="mt-4 max-w-[380px] text-[13.5px] leading-6 text-farm-muted">
                Bringing essential farming services, agricultural information and useful resources together for farmers.
              </p>
            </div>
            <div>
              <h3 className="text-sm font-bold">Quick navigation</h3>
              <div className="mt-4 flex flex-col items-start gap-2.5">
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToSection(item.id)}
                    className="text-[13.5px] text-farm-muted hover:text-farm-green"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-sm font-bold">Farming modules</h3>
              <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2.5">
                {services.map((service) => (
                  <button
                    key={service.route}
                    type="button"
                    onClick={() => navigate(service.route)}
                    className="text-left text-[13.5px] text-farm-muted hover:text-farm-green"
                  >
                    {service.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-10 flex flex-col gap-3 border-t border-farm-sageBorder pt-6 text-[12.5px] text-farm-muted sm:flex-row sm:items-center sm:justify-between">
            <p>Copyright {new Date().getFullYear()} FarmEasy. All rights reserved.</p>
            <button type="button" onClick={() => navigate('help-support')} className="text-left font-semibold text-farm-green hover:underline">
              Help & Support
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
