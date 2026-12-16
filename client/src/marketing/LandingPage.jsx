import { Link } from 'react-router-dom'
import ProductMockup from './ProductMockup.jsx'
import { EXAMPLE_COMPANIES, FEATURES, FOOTER_COLUMNS, STEPS } from './content.js'

const CONTAINER = 'mx-auto max-w-[1200px] px-6'

export default function LandingPage() {
  return (
    <>
      <TopNav />
      <main>
        <Hero />
        <Features />
        <HowItWorks />
        <ExampleCompanies />
        <FinalCallToAction />
      </main>
      <Footer />
    </>
  )
}

function TopNav() {
  return (
    <header className="border-b border-neutral-200">
      <nav className={`${CONTAINER} flex items-center justify-between gap-4 py-4`}>
        <Link to="/" className="font-semibold tracking-tight whitespace-nowrap">Referral Desk</Link>
        <div className="flex items-center gap-4 text-sm whitespace-nowrap sm:gap-6">
          <a href="#features" className="hidden text-neutral-600 hover:text-black sm:inline">Features</a>
          <Link to="/login" className="text-neutral-600 hover:text-black" data-testid="nav-login">Log in</Link>
          <Link to="/signup" className="btn-primary" data-testid="nav-signup">Get started</Link>
        </div>
      </nav>
    </header>
  )
}

function Hero() {
  return (
    <section className={`${CONTAINER} py-24 text-center`}>
      <h1 className="mx-auto max-w-4xl text-5xl font-semibold tracking-tight text-balance sm:text-6xl">
        Know what every referral is missing
      </h1>
      <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-neutral-600">
        Referral Desk turns a referral document into a short list of details, flags the gaps, and
        shows you when it is ready to schedule.
      </p>
      <div className="mt-10 flex flex-wrap items-center justify-center gap-6">
        <Link to="/signup" className="btn-primary px-6 py-3 text-base" data-testid="hero-cta-signup">
          Get started — it&rsquo;s free
        </Link>
        <Link to="/login" className="font-medium text-neutral-700 hover:text-black" data-testid="hero-login">
          Log in
        </Link>
      </div>
      <ProductMockup />
    </section>
  )
}

function Features() {
  return (
    <section id="features" className="border-t border-neutral-200 bg-neutral-50 py-24">
      <div className={CONTAINER}>
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Less re-typing, fewer surprises</h2>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {FEATURES.map(({ icon, title, text }) => (
            <div key={title} className="card">
              <span
                aria-hidden="true"
                className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-lg font-semibold text-indigo-600"
              >
                {icon}
              </span>
              <h3 className="mt-4 font-medium">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function HowItWorks() {
  return (
    <section id="how-it-works" className={`${CONTAINER} py-24`}>
      <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">How it works</h2>
      <ol className="mt-12 grid gap-10 md:grid-cols-3">
        {STEPS.map(({ title, text }, index) => (
          <li key={title}>
            <span className="text-sm font-semibold text-indigo-600">{index + 1}</span>
            <h3 className="mt-2 text-lg font-medium">{title}</h3>
            <p className="mt-2 leading-relaxed text-neutral-600">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

function ExampleCompanies() {
  return (
    <section className="border-y border-neutral-200 py-24">
      <div className={`${CONTAINER} text-center`}>
        <p className="text-sm text-neutral-600">
          Fictional example companies, shown for illustration only. They are not customers.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-x-12 gap-y-4 text-xl font-semibold tracking-tight text-neutral-500">
          {EXAMPLE_COMPANIES.map((name) => <span key={name}>{name}</span>)}
        </div>
      </div>
    </section>
  )
}

function FinalCallToAction() {
  return (
    <section className={`${CONTAINER} py-24 text-center`}>
      <h2 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
        Get your next referral ready to schedule
      </h2>
      <p className="mt-4 text-lg text-neutral-600">
        Create an account and try it with a made-up sample referral.
      </p>
      <Link to="/signup" className="btn-primary mt-8 px-8 py-4 text-lg" data-testid="footer-cta-signup">
        Get started
      </Link>
    </section>
  )
}

function Footer() {
  return (
    <footer className="border-t border-neutral-200 bg-neutral-50 py-16 text-sm">
      <div className={CONTAINER}>
        <div className="grid gap-8 sm:grid-cols-3">
          {FOOTER_COLUMNS.map(({ title, links }) => (
            <div key={title}>
              <p className="font-medium">{title}</p>
              <ul className="mt-3 space-y-2 text-neutral-600">
                {links.map(({ text, href }) => (
                  <li key={text}><a href={href} className="hover:text-black">{text}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-12 text-neutral-600">
          &copy; {new Date().getFullYear()} Referral Desk. A demo product, for made-up data only.
        </p>
      </div>
    </footer>
  )
}
