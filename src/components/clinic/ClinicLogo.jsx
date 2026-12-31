import { cx } from '../ui/Primitives'

/**
 * The clinic's logo tile. An uploaded logo fills the tile; without one the
 * default mark (a heart carrying a pulse line) is shown. The names are left
 * out because every place the tile appears already shows them beside it.
 */
export default function ClinicLogo({ name, logo, className }) {
  return (
    <div
      className={cx(
        'flex h-[112px] w-[128px] shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#F4F7F7] px-2',
        className,
      )}
    >
      {logo ? (
        <img src={logo} alt={name.en} className="h-full w-full object-contain p-1.5" />
      ) : (
        <svg width="64" height="56" viewBox="0 0 58 50" fill="none" role="img" aria-label={name.en}>
          <path
            d="M29 46S4 31.5 4 16.5C4 9 9.8 4 16.3 4 21.6 4 26 7.3 29 11.6 32 7.3 36.4 4 41.7 4 48.2 4 54 9 54 16.5 54 31.5 29 46 29 46Z"
            stroke="#0F766E"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path
            d="M12 24h9l3.5-7 5 14 4-9h12.5"
            stroke="#0F766E"
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </div>
  )
}
