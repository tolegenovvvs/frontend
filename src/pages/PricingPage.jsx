import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

const plans = [
  { name: 'Guest', price: 'Free', text: 'Browse events and build a cart.' },
  { name: 'Fan', price: '$9/mo', text: 'Save tickets and get early access.', hot: true },
  { name: 'Organizer', price: '$19/mo', text: 'Create and manage events.' }
];

export default function PricingPage() {
  useDocumentTitle('Pricing');

  return (
    <>
      <div className="page-title">
        <p className="eyebrow">Plans</p>
        <h1>Pricing</h1>
      </div>
      <div className="cards-grid">
        {plans.map((plan) => (
          <div key={plan.name} className={`glass-card plan ${plan.hot ? 'hot' : ''}`}>
            <h2>{plan.name}</h2>
            <b>{plan.price}</b>
            <p>{plan.text}</p>
          </div>
        ))}
      </div>
    </>
  );
}
