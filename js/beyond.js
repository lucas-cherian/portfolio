/* BEYOND ENGINEERING PHOTO GALLERY */

const beyondPhotos = document.querySelectorAll(".beyond-photo");

const lightbox = document.getElementById("photo-lightbox");
const lightboxImage = document.getElementById("lightbox-image");
const lightboxCaption = document.getElementById("lightbox-caption");
const lightboxClose = document.getElementById("lightbox-close");

let lastSelectedPhoto = null;

/* LOAD GALLERY PHOTOS */

beyondPhotos.forEach(photo => {
    const image = new Image();

    image.alt = photo.dataset.caption;
    image.decoding = "async";

    image.addEventListener("load", () => {
        photo.prepend(image);
        photo.classList.add("has-image");
    });

    image.addEventListener("error", () => {
        photo.classList.remove("has-image");
    });

    image.src = photo.dataset.image;

    /* OPEN EXPANDED PHOTO */

    photo.addEventListener("click", () => {

        // Keep placeholders inactive until photos are added
        if (!photo.classList.contains("has-image")) {
            return;
        }

        lastSelectedPhoto = photo;

        lightboxImage.src = image.src;
        lightboxImage.alt = photo.dataset.caption;

        lightboxCaption.textContent = photo.dataset.caption;

        lightbox.showModal();
        document.body.classList.add("lightbox-open");
    });
});

/* CLOSE PHOTO VIEWER */

lightboxClose.addEventListener("click", () => {
    lightbox.close();
});

/* CLOSE WHEN CLICKING OUTSIDE */

lightbox.addEventListener("click", event => {
    if (event.target === lightbox) {
        lightbox.close();
    }
});

/* RESTORE PAGE AFTER CLOSING */

lightbox.addEventListener("close", () => {
    document.body.classList.remove("lightbox-open");

    lightboxImage.removeAttribute("src");

    if (lastSelectedPhoto) {
        lastSelectedPhoto.focus({
            preventScroll: true
        });
    }
});