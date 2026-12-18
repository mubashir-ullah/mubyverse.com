import { SITE } from '../config/site'

const featured = SITE.projects.slice(0, 6)

type Props = {
  /** Visually hidden for the 3D path; full copy for the 2D fallback. */
  mode?: 'visible' | 'sr-only'
}

/**
 * Hire-intent copy kept in the DOM for crawlers and accessibility.
 * Same facts as contact, skills, and projects elsewhere on the site.
 */
export function SeoCrawl({ mode = 'visible' }: Props) {
  const className = mode === 'sr-only' ? 'seo-crawl sr-only' : 'seo-crawl'

  return (
    <section className={className} aria-label="Hire Mubashir">
      <h1>{SITE.seoHeading}</h1>
      <p>
        {SITE.fullName} is a {SITE.jobTitle.toLowerCase()} from Chitral, Pakistan. {SITE.intro}
      </p>

      <h2>What you can hire me for</h2>
      <p>{SITE.hirePitch}</p>
      <p>{SITE.service.description} Available remotely ({SITE.service.areaServed.toLowerCase()}).</p>

      <h2>Skills</h2>
      <ul>
        {SITE.skills.map((skill) => (
          <li key={skill}>{skill}</li>
        ))}
      </ul>

      <h2>Selected projects</h2>
      <ul>
        {featured.map((project) => (
          <li key={project.id}>
            {project.url ? (
              <a href={project.url} target="_blank" rel="noreferrer">
                {project.name}
              </a>
            ) : (
              <span>{project.name}</span>
            )}
            {': '}
            {project.blurb.replace(/\u2014/g, '-')} ({project.year}. {project.stack})
          </li>
        ))}
      </ul>

      <h2>How to hire</h2>
      <p>
        Email{' '}
        <a href={`mailto:${SITE.contact.email}`}>{SITE.contact.email}</a> with your project goals,
        timeline, and stack preferences. Resume:{' '}
        <a href={SITE.resumeUrl} target="_blank" rel="noreferrer">
          {SITE.fullName} resume PDF
        </a>
        . Also on{' '}
        <a href={SITE.contact.github} target="_blank" rel="noreferrer">
          GitHub
        </a>{' '}
        and{' '}
        <a href={SITE.contact.linkedin} target="_blank" rel="noreferrer">
          LinkedIn
        </a>
        .
      </p>
    </section>
  )
}
