(function () {
    var links = Array.prototype.slice.call(document.querySelectorAll('.gallery-grid a'));
    if (!links.length) {
        return;
    }

    var items = links
        .map(function (link) {
            var img = link.querySelector('img');
            if (!img) {
                return null;
            }

            var thumbSrc = img.getAttribute('src') || '';
            var fullSrc = thumbSrc.replace('_min.', '.');

            return {
                thumbSrc: thumbSrc,
                fullSrc: fullSrc,
                alt: img.getAttribute('alt') || ''
            };
        })
        .filter(Boolean);

    if (!items.length) {
        return;
    }

    var overlay = document.createElement('div');
    overlay.className = 'lightbox-overlay';
    overlay.setAttribute('aria-hidden', 'true');

    var stage = document.createElement('div');
    stage.className = 'lightbox-stage';

    var image = document.createElement('img');
    image.className = 'lightbox-image';
    image.setAttribute('alt', '');

    var closeBtn = document.createElement('button');
    closeBtn.className = 'lightbox-btn lightbox-close';
    closeBtn.setAttribute('type', 'button');
    closeBtn.setAttribute('aria-label', 'Bezárás');
    closeBtn.textContent = '×';

    var prevBtn = document.createElement('button');
    prevBtn.className = 'lightbox-btn lightbox-prev';
    prevBtn.setAttribute('type', 'button');
    prevBtn.setAttribute('aria-label', 'Előző kép');
    prevBtn.textContent = '‹';

    var nextBtn = document.createElement('button');
    nextBtn.className = 'lightbox-btn lightbox-next';
    nextBtn.setAttribute('type', 'button');
    nextBtn.setAttribute('aria-label', 'Következő kép');
    nextBtn.textContent = '›';

    stage.appendChild(image);
    stage.appendChild(closeBtn);
    stage.appendChild(prevBtn);
    stage.appendChild(nextBtn);
    overlay.appendChild(stage);
    document.body.appendChild(overlay);

    var currentIndex = 0;
    var touchStartX = 0;
    var touchEndX = 0;

    function setImage(index) {
        var targetIndex = (index + items.length) % items.length;
        currentIndex = targetIndex;
        var item = items[targetIndex];

        image.src = item.thumbSrc;
        image.alt = item.alt;
        image.decoding = 'async';

        var hiRes = new Image();
        hiRes.decoding = 'async';
        hiRes.src = item.fullSrc;
        hiRes.onload = function () {
            if (currentIndex === targetIndex) {
                image.src = item.fullSrc;
            }
        };
    }

    function openLightbox(index) {
        setImage(index);
        overlay.classList.add('is-open');
        overlay.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
        overlay.classList.remove('is-open');
        overlay.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    function showNext() {
        setImage(currentIndex + 1);
    }

    function showPrev() {
        setImage(currentIndex - 1);
    }

    links.forEach(function (link, index) {
        link.addEventListener('click', function (event) {
            event.preventDefault();
            openLightbox(index);
        });
    });

    overlay.addEventListener('click', function (event) {
        if (event.target === overlay || event.target === stage) {
            closeLightbox();
        }
    });

    closeBtn.addEventListener('click', closeLightbox);
    nextBtn.addEventListener('click', function (event) {
        event.stopPropagation();
        showNext();
    });
    prevBtn.addEventListener('click', function (event) {
        event.stopPropagation();
        showPrev();
    });

    document.addEventListener('keydown', function (event) {
        if (!overlay.classList.contains('is-open')) {
            return;
        }

        if (event.key === 'Escape') {
            closeLightbox();
        }
        if (event.key === 'ArrowRight') {
            showNext();
        }
        if (event.key === 'ArrowLeft') {
            showPrev();
        }
    });

    stage.addEventListener('touchstart', function (event) {
        touchStartX = event.changedTouches[0].clientX;
    }, { passive: true });

    stage.addEventListener('touchend', function (event) {
        touchEndX = event.changedTouches[0].clientX;
        var delta = touchEndX - touchStartX;

        if (Math.abs(delta) < 40) {
            return;
        }

        if (delta < 0) {
            showNext();
        } else {
            showPrev();
        }
    }, { passive: true });
})();
