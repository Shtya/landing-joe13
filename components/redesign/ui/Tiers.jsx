/*
 * A product's packages: price per user per month by team size. Compact inside
 * the Work card, larger (`big`) on the product's page. Data: `pricing` in work.js.
 */
export default function Tiers({ pricing, name, big = false }) {
  return (
    <div className={`j13-tiers${big ? ' is-big' : ''}`}>
      <ul aria-label={`${pricing.title} — ${name}`}>
        {pricing.tiers.map((tier) => (
          <li key={tier.size}>
            <span className="j13-tiers__size">
              {tier.size}
              {big ? ` ${pricing.users}` : <span className="j13-sr"> {pricing.users}</span>}
            </span>
            <span className="j13-tiers__price">
              <b>{tier.price}</b> {pricing.currency}
            </span>
            {big ? <span className="j13-tiers__unit">{pricing.unit}</span> : null}
          </li>
        ))}
      </ul>
      {big ? null : <p>{pricing.unit}</p>}
    </div>
  );
}
