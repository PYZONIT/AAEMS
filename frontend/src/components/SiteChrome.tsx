import Icon from "./Icon";
import { school } from "@/data/site";

/** Icon sprite, intro/transition curtain and scroll progress bar. Sits before the header. */
export function ChromeTop() {
  return (
    <>
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
        <symbol id="i-arrow" viewBox="0 0 24 24"><path d="M4 12h16M14 6l6 6-6 6" /></symbol>
        <symbol id="i-chevron" viewBox="0 0 12 8"><path d="M1 1.5l5 5 5-5" /></symbol>
        <symbol id="i-close" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" /></symbol>
        <symbol id="i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" /></symbol>
        <symbol id="i-phone" viewBox="0 0 24 24"><path d="M6.5 3.5h3l1.5 4-2 1.5a12 12 0 006 6l1.5-2 4 1.5v3a2 2 0 01-2 2A16 16 0 014.5 5.5a2 2 0 012-2z" /></symbol>
        <symbol id="i-mail" viewBox="0 0 24 24"><rect x="3" y="5.5" width="18" height="13" rx="1" /><path d="M3.5 6.5l8.5 6.5 8.5-6.5" /></symbol>
        <symbol id="i-pin" viewBox="0 0 24 24"><path d="M12 21s7-6.2 7-11.5A7 7 0 005 9.5C5 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></symbol>
        <symbol id="i-calendar" viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="1" /><path d="M3.5 10h17M8 3v4M16 3v4" /></symbol>
      </svg>

      <div className="loader" aria-hidden="true" data-loader>
        <div className="loader__center">
          <div className="loader__emblem">
            <span className="loader__halo" />
            <img src="/images/logo-emblem-light.svg" alt="" width="96" height="98" />
          </div>
          <p className="loader__name">{school.name}</p>
          <p className="loader__motto">Where Knowledge Meets Character</p>
          <div className="loader__progress">
            <span className="loader__bar"><span /></span>
            <span className="loader__count" data-loader-count>0</span>
          </div>
        </div>
      </div>
      <div className="scroll-progress" aria-hidden="true" data-progress></div>
    </>
  );
}

/** Photograph viewer and custom cursor. Sits after the footer. */
export function ChromeBottom() {
  return (
    <>
      <div className="lightbox" role="dialog" aria-modal="true" aria-label="Photograph viewer" data-lightbox hidden>
        <div className="lightbox__bar">
          <span className="lightbox__count" data-lightbox-count></span>
          <button className="lightbox__btn" type="button" data-lightbox-close>
            <span className="visually-hidden">Close</span>
            <Icon name="close" />
          </button>
        </div>
        <div className="lightbox__stage">
          <img className="lightbox__img" alt="" data-lightbox-img />
          <button className="lightbox__btn lightbox__nav lightbox__nav--prev" type="button" data-lightbox-prev>
            <span className="visually-hidden">Previous photograph</span>
            <Icon name="arrow" />
          </button>
          <button className="lightbox__btn lightbox__nav lightbox__nav--next" type="button" data-lightbox-next>
            <span className="visually-hidden">Next photograph</span>
            <Icon name="arrow" />
          </button>
        </div>
        <p className="lightbox__caption" data-lightbox-caption></p>
      </div>

      <div className="cursor is-hidden" aria-hidden="true" data-cursor-el>
        <span className="cursor__inner" data-cursor-label>View</span>
      </div>
    </>
  );
}
