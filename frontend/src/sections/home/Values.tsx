import { QuoteBand } from "@/components/Blocks";
import Icon from "@/components/Icon";

/**
 * Vision and values band (Launch Handbook A14, D3): who the school is, straight after the facts.
 * The quotation and its credit follow www.aaems.in exactly; English only.
 */
export default function Values() {
  return (
    <QuoteBand
      surface="surface-sage"
      quote="“I was sent only to perfect good character.”"
      source="The Prophet Muhammad, peace be upon him · Hadith (Musnad Aḥmad)"
    >
      <p className="quote-band__after">
        <strong>Rooted in Faith. Driven by Excellence. Committed to Justice.</strong>
      </p>
      <div className="quote-band__actions">
        <a className="link-arrow" href="/about#vision">
          Our vision and mission <Icon name="arrow" />
        </a>
      </div>
    </QuoteBand>
  );
}
