import { SOCIAL_LINKS } from '../config/site'
import { useI18n } from '../i18n/I18nProvider'

export function SocialLinks() {
  const { t } = useI18n()

  return (
    <nav className="row justify-content-around align-items-center text-center" aria-label={t('social.navLabel')}>
      {SOCIAL_LINKS.map((link) => (
        <a key={link.id} className="col-3 mb-5" id={link.id} href={link.href} aria-label={link.label}>
          <i className={link.icon} aria-hidden="true" />
        </a>
      ))}
      <a className="col-3 mb-5" id="store-link" href="#store" aria-label={t('social.store')}>
        <i className="fa-brands fa-app-store" aria-hidden="true" />
      </a>
    </nav>
  )
}
