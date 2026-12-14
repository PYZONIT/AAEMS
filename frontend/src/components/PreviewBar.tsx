import { draftMode } from "next/headers";

/** Shown only to an editor previewing unpublished changes (app/api/preview). Visitors never see it. */
export default async function PreviewBar() {
  const { isEnabled } = await draftMode();
  if (!isEnabled) return null;
  return (
    <form className="preview-bar" method="post" action="/api/preview/exit" role="status">
      <span className="preview-bar__dot" aria-hidden="true" />
      <span>
        <strong>Preview</strong> — unpublished changes, visible only to you
      </span>
      <input type="hidden" name="path" value="/" data-preview-path />
      <button type="submit">Leave preview</button>
      {/* Return to the page being previewed rather than the home page */}
      <script dangerouslySetInnerHTML={{ __html: "document.querySelector('[data-preview-path]').value=location.pathname" }} />
    </form>
  );
}
