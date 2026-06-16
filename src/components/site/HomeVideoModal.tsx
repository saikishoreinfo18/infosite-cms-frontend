/** Homepage-only YouTube modal — kept out of CMS HTML so it cannot leak onto other routes. */
export function HomeVideoModal() {
  return (
    <div id="homeVideoModal" className="home-video-modal" aria-hidden="true">
      <div className="home-video-modal__backdrop js-home-video-close" />
      <div
        className="home-video-modal__dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="homeVideoModalLabel"
      >
        <div className="home-video-modal__header">
          <h5 className="home-video-modal__title" id="homeVideoModalLabel">
            Video
          </h5>
          <button type="button" className="home-video-modal__close js-home-video-close" aria-label="Close">
            ×
          </button>
        </div>
        <div className="home-video-modal__body">
          <div className="ratio ratio-16x9">
            <iframe
              id="homeVideoFrame"
              src=""
              title="Home Video"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
        </div>
      </div>
    </div>
  )
}
