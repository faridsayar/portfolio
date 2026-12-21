// NOTE: Draft game-asset pages — thumbnail gallery swaps the main still.

(function initGameAssetGalleries() {
  const galleries = document.querySelectorAll('[data-game-assets-gallery]');
  galleries.forEach((gallery) => {
    const stageImg = gallery.querySelector('[data-game-assets-stage]');
    const thumbs = Array.from(gallery.querySelectorAll('[data-game-assets-thumb]'));
    if (!stageImg || thumbs.length === 0) return;

    thumbs.forEach((thumb) => {
      thumb.addEventListener('click', () => {
        const nextSrc = thumb.getAttribute('data-src');
        const nextAlt = thumb.getAttribute('data-alt') || '';
        if (!nextSrc) return;
        stageImg.src = nextSrc;
        stageImg.alt = nextAlt;
        thumbs.forEach((item) =>
          item.setAttribute('aria-pressed', item === thumb ? 'true' : 'false')
        );
      });
    });
  });
})();
