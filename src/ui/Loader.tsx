import { useStore } from '../store/useStore'
import { SITE } from '../config/site'

export function Loader() {
  const ready = useStore((s) => s.stage !== 'loading')
  return (
    <div className={`loader${ready ? ' is-done' : ''}`} role="status" aria-hidden={ready}>
      <div className="loader-sky" aria-hidden>
        <span className="loader-cloud loader-cloud-far-a" />
        <span className="loader-cloud loader-cloud-far-b" />
        <span className="loader-cloud loader-cloud-mid-a" />
        <span className="loader-cloud loader-cloud-mid-b" />
        <span className="loader-cloud loader-cloud-near-a" />
        <span className="loader-cloud loader-cloud-near-b" />
        <span className="loader-cloud loader-cloud-near-c" />
        <span className="loader-mist loader-mist-a" />
        <span className="loader-mist loader-mist-b" />
        <span className="loader-swirl loader-swirl-a" />
        <span className="loader-swirl loader-swirl-b" />
        <span className="loader-swirl loader-swirl-c" />
      </div>
      <p className="loader-greeting">
        <span className="loader-greeting-main">{SITE.loaderGreeting}</span>
        <span className="loader-greeting-sub">{SITE.loaderGreetingSub}</span>
      </p>
      <span className="sr-only">Loading</span>
    </div>
  )
}
