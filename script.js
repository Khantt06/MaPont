"use strict";

/* PERSONAL CUSTOMIZATION */

const CONFIG = {
    sisterName: "Ma Pont",
    brotherName: "GuuGu",
    birthdayDate: "26.12.1986",

    portrait: "portrait.jpg",
    childhoodPhoto: "childhood.jpg",
    currentPhoto: "current.jpg",

    music: [
        "Love Story.mp3",
        "You are my world.mp3"
    ],

    gallery: [
    {
        image: "1.JPG",
        caption: "When I thought I was already taller than you."
    },
    {
        image: "2.JPG",
        caption: "Our modeling era. No agency, just attitude."
    },
    {
        image: "3.JPG",
        caption: "Little GuuGu, too much thanaka, and you."
    },
    {
        image: "4.JPG",
        caption: "The little shop, matching peace signs, and the days I miss."
    },
    {
        image: "5.JPG",
        caption: "Me wearing Spider-Man, sitting beside my real-life superhero."
    },
    {
        image: "6.JPG",
        caption: "Matching thanaka, simpler days, and a childhood I'd happily live again."
    }
],

    messages: [
        "Thank you for raising me.",
        "Thank you for being patient with me, even when I wasn't easy to deal with.",
        "Thank you for making my childhood feel like home.",
        "Thank you for being someone I could always look up to.",
        "Thank you for all the little things you did that I didn't understand until I grew older.",
        "Thank you for being so much more than just my cousin sister."
    ]
};


/* HELPERS */

const $ = selector => document.querySelector(selector);

const $$ = selector =>
    [...document.querySelectorAll(selector)];

const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
);

function delay(ms) {
    return new Promise(resolve => {
        setTimeout(resolve, reducedMotion.matches ? 0 : ms);
    });
}

function setPhoto(element, source, alt) {
    element.hidden = false;
    element.alt = alt;

    element.onerror = () => {
        element.hidden = true;
    };

    if (!source) {
        element.hidden = true;
        element.removeAttribute("src");
        return;
    }

    element.src = source;
}


/* PERSONAL DETAILS */

$$("[data-sister-name]").forEach(element => {
    element.textContent = CONFIG.sisterName;
});

$("#brother-name").textContent = CONFIG.brotherName;

$("#birthday-date").textContent =
    CONFIG.birthdayDate || "For you, today and always";

setPhoto(
    $("#portrait"),
    CONFIG.portrait,
    "A photograph of my sister"
);

setPhoto(
    $("#then-photo"),
    CONFIG.childhoodPhoto,
    "A memory from childhood"
);

setPhoto(
    $("#now-photo"),
    CONFIG.currentPhoto,
    "A more recent photograph"
);


/* BACKGROUND MUSIC PLAYLIST */

const audio = $("#soundtrack");
const playPause = $("#play-pause");
const mute = $("#mute");
const volume = $("#volume");
const soundPanel = $("#sound-panel");
const musicStatus = $("#music-status");

const playlist = CONFIG.music.filter(Boolean);

let currentTrack = 0;
let audioInitialized = false;
let audioUnavailable = false;
let playbackRequested = false;

const failedTracks = new Set();

audio.volume = 0.35;
audio.loop = false;

function getTrackName() {
    return (playlist[currentTrack] || "")
        .replace(/\.[^.]+$/, "");
}

function updateAudio() {
    playPause.textContent = audio.paused ? "Play" : "Pause";

    mute.textContent = audio.muted ? "Unmute" : "Mute";

    if (audioUnavailable) {
        musicStatus.textContent = "Sound unavailable";
    } else if (audio.paused) {
        musicStatus.textContent = "Soundtrack paused";
    } else {
        musicStatus.textContent =
            getTrackName() + (audio.muted ? " · Muted" : "");
    }
}

function unavailableAudio() {
    audioUnavailable = true;
    playbackRequested = false;

    playPause.disabled = true;
    $("#previous-song").disabled = true;
    $("#next-song").disabled = true;
    mute.disabled = true;
    volume.disabled = true;

    updateAudio();
}

function startMusic() {
    if (audioUnavailable) return;

    if (!playlist.length) {
        unavailableAudio();
        return;
    }

    playbackRequested = true;

    if (!audioInitialized) {
        audio.src = playlist[currentTrack];
        audioInitialized = true;
    }

    const playback = audio.play();

    if (playback) {
        playback.catch(() => {
            updateAudio();
        });
    }
}

function pauseMusic() {
    playbackRequested = false;
    audio.pause();
}

function selectNextTrack(direction = 1) {
    if (!playlist.length) return false;

    for (let i = 1; i <= playlist.length; i++) {
        const nextIndex =
            (currentTrack + direction * i + playlist.length)
            % playlist.length;

        if (!failedTracks.has(nextIndex)) {
            currentTrack = nextIndex;
            audioInitialized = false;
            return true;
        }
    }

    return false;
}


/* PREVIOUS SONG */

$("#previous-song").addEventListener("click", () => {
    if (selectNextTrack(-1)) {
        startMusic();
    }
});


/* NEXT SONG */

$("#next-song").addEventListener("click", () => {
    if (selectNextTrack(1)) {
        startMusic();
    }
});


/* AUTOMATIC SONG REPEAT */

audio.addEventListener("ended", () => {
    if (selectNextTrack()) {
        startMusic();
    } else {
        unavailableAudio();
    }
});


/* MISSING AUDIO HANDLING */

audio.addEventListener("error", () => {
    failedTracks.add(currentTrack);

    if (selectNextTrack()) {
        if (playbackRequested) {
            startMusic();
        }
    } else {
        unavailableAudio();
    }
});


/* PLAY AND PAUSE */

playPause.addEventListener("click", () => {
    if (audio.paused) {
        startMusic();
    } else {
        pauseMusic();
    }
});


/* MUTE AND UNMUTE */

mute.addEventListener("click", () => {
    audio.muted = !audio.muted;
    updateAudio();
});


/* VOLUME CONTROL */

volume.addEventListener("input", () => {
    audio.volume = Number(volume.value);

    if (audio.volume > 0) {
        audio.muted = false;
    }

    updateAudio();
});

audio.addEventListener("play", updateAudio);
audio.addEventListener("pause", updateAudio);
audio.addEventListener("volumechange", updateAudio);


/* CHAPTER NAVIGATION */

const scenes = $$(".scene");

const chapters = [
    "The beginning",
    "My safe place",
    "Time kept moving",
    "A frequency only we know",
    "Some days never leave us",
    "What I never told you",
    "A new morning"
];

let currentChapter = 0;

const navigation = $("#journey-navigation");
const nextButton = $("#forward");
const backButton = $("#back");
const enterButton = $("#enter");

let entering = false;

function showChapter(index) {
    if (index < 0 || index >= scenes.length) return;

    currentChapter = index;

    scenes.forEach((scene, sceneIndex) => {
        const active = sceneIndex === index;

        scene.hidden = !active;
        scene.classList.toggle("active", active);
    });

    document.body.dataset.chapter = String(index);

    navigation.hidden = index === 0;

    $("#chapter-label").textContent = chapters[index];

    $("#chapter-progress").style.width =
        `${index / (scenes.length - 1) * 100}%`;

    backButton.disabled = index === 0;

    nextButton.disabled = index === scenes.length - 1;

    if (index === 0) {
        enterButton.disabled = false;
        enterButton.textContent = "Turn on the light";

        $("#house").classList.remove("lit");

        soundPanel.hidden = true;
        soundPanel.open = false;

        pauseMusic();
    } else {
        soundPanel.hidden = false;
    }

    window.scrollTo({
        top: 0,
        behavior: "instant"
    });
}

nextButton.addEventListener("click", () => {
    showChapter(currentChapter + 1);
});

backButton.addEventListener("click", () => {
    showChapter(currentChapter - 1);
});


/* KEYBOARD NAVIGATION */

document.addEventListener("keydown", event => {
    if (currentChapter === 0) return;

    if ($("#photo-dialog").open) return;

    const tag = document.activeElement?.tagName;

    if (["INPUT", "BUTTON", "SUMMARY", "TEXTAREA"].includes(tag)) {
        return;
    }

    if (event.key === "ArrowRight") {
        showChapter(currentChapter + 1);
    }

    if (event.key === "ArrowLeft") {
        showChapter(currentChapter - 1);
    }
});


/* OPENING INTERACTION */

enterButton.addEventListener("click", async () => {
    if (entering) return;

    entering = true;
    enterButton.disabled = true;

    $("#house").classList.add("lit");

    enterButton.textContent = "Welcome home ♡";

    startMusic();

    await delay(1600);

    showChapter(1);

    entering = false;
});


/* CURTAIN INTERACTION */

const curtainButton = $("#open-curtains");

curtainButton.setAttribute("aria-pressed", "false");

curtainButton.addEventListener("click", () => {
    const isOpen = $("#window-scene")
        .classList.toggle("open");

    curtainButton.textContent = isOpen
        ? "Close the curtains"
        : "Let the light in";

    curtainButton.setAttribute(
        "aria-pressed",
        String(isOpen)
    );
});


/* THEN AND NOW SLIDER */

const timeSlider = $("#time-slider");

timeSlider.addEventListener("input", () => {
    $("#comparison").style.setProperty(
        "--split",
        `${timeSlider.value}%`
    );
});


/* GRATITUDE RADIO */

let frequency = 0;

const frequencySlider = $("#frequency-slider");

frequencySlider.max = CONFIG.messages.length - 1;

function tuneRadio(index) {
    if (!CONFIG.messages.length) return;

    frequency = (
        index + CONFIG.messages.length
    ) % CONFIG.messages.length;

    frequencySlider.value = frequency;

    $("#frequency-number").textContent =
        String(frequency + 1).padStart(2, "0");

    $("#frequency-message").textContent =
        CONFIG.messages[frequency];

    $(".radio-knob").style.transform =
        `rotate(${frequency * 55}deg)`;
}

frequencySlider.addEventListener("input", () => {
    tuneRadio(Number(frequencySlider.value));
});

$("#previous-frequency").addEventListener("click", () => {
    tuneRadio(frequency - 1);
});

$("#next-frequency").addEventListener("click", () => {
    tuneRadio(frequency + 1);
});

tuneRadio(0);


/* PRIVATE PHOTO CINEMA */

let currentFilm = 0;

const filmPhoto = $("#film-photo");
const filmDots = $("#film-dots");
const filmCount = $("#film-count");
const filmCaption = $("#film-caption");

CONFIG.gallery.forEach((photo, index) => {
    const dot = document.createElement("button");

    dot.type = "button";

    dot.className = "film-dot";

    dot.setAttribute(
        "aria-label",
        `Go to photo ${index + 1}`
    );

    dot.addEventListener("click", () => {
        showFilm(index);
    });

    filmDots.appendChild(dot);
});

function showFilm(index) {
    if (!CONFIG.gallery.length) return;

    currentFilm = (
        index + CONFIG.gallery.length
    ) % CONFIG.gallery.length;

    const photo = CONFIG.gallery[currentFilm];

    setPhoto(
        filmPhoto,
        photo.image,
        photo.caption
    );

    filmCaption.textContent = photo.caption;

    filmCount.textContent =
        String(currentFilm + 1).padStart(2, "0") +
        " / " +
        String(CONFIG.gallery.length).padStart(2, "0");

    $$(".film-dot").forEach((dot, dotIndex) => {
        const active = dotIndex === currentFilm;

        dot.classList.toggle("current", active);

        dot.setAttribute(
            "aria-current",
            String(active)
        );
    });
}

$("#previous-film").addEventListener("click", () => {
    showFilm(currentFilm - 1);
});

$("#next-film").addEventListener("click", () => {
    showFilm(currentFilm + 1);
});

showFilm(0);


/* MOBILE SWIPE INTERACTION */

const cinemaScreen = $("#cinema-screen");

let touchStart = null;
let lastSwipe = 0;

cinemaScreen.addEventListener("touchstart", event => {
    if (event.touches.length !== 1) {
        touchStart = null;
        return;
    }

    touchStart = {
        x: event.touches[0].clientX,
        y: event.touches[0].clientY
    };
}, { passive: true });

cinemaScreen.addEventListener("touchend", event => {
    if (!touchStart || !event.changedTouches.length) return;

    const x =
        event.changedTouches[0].clientX - touchStart.x;

    const y =
        event.changedTouches[0].clientY - touchStart.y;

    touchStart = null;

    if (
        Math.abs(x) > 55 &&
        Math.abs(x) > Math.abs(y) * 1.4
    ) {
        lastSwipe = Date.now();

        showFilm(currentFilm + (x < 0 ? 1 : -1));
    }
}, { passive: true });

cinemaScreen.addEventListener("touchcancel", () => {
    touchStart = null;
});


/* FULLSCREEN PHOTO VIEWER */

const photoDialog = $("#photo-dialog");

function updateExpandedPhoto() {
    if (!CONFIG.gallery.length) return;

    const photo = CONFIG.gallery[currentFilm];

    setPhoto(
        $("#expanded-photo"),
        photo.image,
        photo.caption
    );

    $("#expanded-caption").textContent = photo.caption;
}

cinemaScreen.addEventListener("click", () => {
    if (Date.now() - lastSwipe < 400) return;

    if (!CONFIG.gallery.length) return;

    updateExpandedPhoto();

    photoDialog.showModal();
});

$("#close-photo").addEventListener("click", () => {
    photoDialog.close();
});

photoDialog.addEventListener("click", event => {
    if (event.target === photoDialog) {
        photoDialog.close();
    }
});

photoDialog.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft") {
        event.preventDefault();
        showFilm(currentFilm - 1);
    } else if (event.key === "ArrowRight") {
        event.preventDefault();
        showFilm(currentFilm + 1);
    } else {
        return;
    }

    updateExpandedPhoto();
});

photoDialog.addEventListener("close", () => {
    cinemaScreen.focus({
        preventScroll: true
    });
});


/* SUNRISE FINALE */

const dawnButton = $("#bring-dawn");

let dawnStarted = false;

dawnButton.addEventListener("click", async () => {
    if (dawnStarted) return;

    dawnStarted = true;

    dawnButton.disabled = true;

    dawnButton.textContent = "A beautiful new day...";

    $("#dawn-scene").classList.add("sunrise");

    await delay(2300);

    dawnButton.hidden = true;

    $("#birthday-message").hidden = false;
});


/* RESTART JOURNEY */

$("#restart").addEventListener("click", () => {
    dawnStarted = false;

    $("#dawn-scene").classList.remove("sunrise");

    $("#birthday-message").hidden = true;

    dawnButton.hidden = false;
    dawnButton.disabled = false;

    dawnButton.textContent = "Bring in the morning";

    $("#house").classList.remove("lit");

    $("#window-scene").classList.remove("open");

    curtainButton.textContent = "Let the light in";

    curtainButton.setAttribute("aria-pressed", "false");

    timeSlider.value = 50;

    $("#comparison").style.setProperty("--split", "50%");

    enterButton.disabled = false;

    enterButton.textContent = "Turn on the light";

    soundPanel.hidden = true;
    soundPanel.open = false;

    pauseMusic();

    currentTrack = 0;
    audioInitialized = false;

    tuneRadio(0);
    showFilm(0);
    showChapter(0);
});


/* INITIALIZE WEBSITE */

updateAudio();

showChapter(0);