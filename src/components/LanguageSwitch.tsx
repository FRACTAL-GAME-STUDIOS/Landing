import { useI18n } from '../i18n/I18nProvider'
import { isLocale, LOCALE_INFO, LOCALES } from '../i18n'

/** Dropdown listing each language by its own name. */
export function LanguageSwitch() {
  const { locale, setLocale, t } = useI18n()

  return (
    <label className="lang-switch">
      <i className="fa-solid fa-globe lang-switch__icon" aria-hidden="true" />
      <select
        className="lang-switch__select"
        aria-label={t('lang.label')}
        value={locale}
        onChange={(event) => {
          if (isLocale(event.target.value)) setLocale(event.target.value)
        }}
      >
        {LOCALES.map((code) => (
          <option key={code} value={code} lang={LOCALE_INFO[code].intl}>
            {LOCALE_INFO[code].name}
          </option>
        ))}
      </select>
      <i className="fa-solid fa-chevron-down lang-switch__chevron" aria-hidden="true" />
    </label>
  )
}
