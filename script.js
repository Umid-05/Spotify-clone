const audio = new Audio();
let songs = [];
let currentSongIndex = -1;

function secondsToMinutesSeconds(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "00:00";

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

function playSong(index) {
    if (index < 0 || index >= songs.length) return;

    currentSongIndex = index;
    const song = songs[currentSongIndex];
    audio.src = `songs/${encodeURIComponent(song)}`;
    document.querySelector(".songinfo").textContent = song;
    document.querySelector(".songtime").textContent = "00:00 / 00:00";
    audio.play().catch(error => console.error("Could not play song:", error));
}

async function main() {
    const response = await fetch("songs/songs.json");
    if (!response.ok) throw new Error("Could not load songs/songs.json");
    songs = await response.json();

    const playPause = document.getElementById("play-pause");
    const songTime = document.querySelector(".songtime");
    const volumeControl = document.querySelector('.volume input[type="range"]');
    const seekBar = document.querySelector(".line");
    const seekCircle = document.querySelector(".circle");

    function updateSeekPosition() {
        if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
        const progress = audio.currentTime / audio.duration;
        seekCircle.style.left = `${progress * 100}%`;
    }

    document.querySelectorAll(".card").forEach(card => {
        card.addEventListener("click", () => {
            const title = card.querySelector("h4").textContent.trim();
            const index = songs.findIndex(song =>
                song.replace(/\.mp3$/i, "").toLowerCase() === title.toLowerCase()
            );

            if (index === -1) {
                console.error("Song not found:", title);
                return;
            }
            playSong(index);
        });
    });

    playPause.addEventListener("click", () => {
        if (!audio.src) return;
        if (audio.paused) {
            audio.play().catch(error => console.error("Could not play song:", error));
        } else {
            audio.pause();
        }
    });

    audio.addEventListener("play", () => {
        playPause.src = "svg_file/pause.svg";
    });
    audio.addEventListener("pause", () => {
        playPause.src = "svg_file/play.svg";
    });

    audio.addEventListener("timeupdate", () => {
        songTime.textContent = `${secondsToMinutesSeconds(audio.currentTime)} / ${secondsToMinutesSeconds(audio.duration)}`;
        updateSeekPosition();
    });
    audio.addEventListener("loadedmetadata", () => {
        songTime.textContent = `${secondsToMinutesSeconds(audio.currentTime)} / ${secondsToMinutesSeconds(audio.duration)}`;
        updateSeekPosition();
    });

    seekBar.addEventListener("click", event => {
        if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
        const bounds = seekBar.getBoundingClientRect();
        const progress = Math.min(1, Math.max(0, (event.clientX - bounds.left) / bounds.width));
        audio.currentTime = progress * audio.duration;
        updateSeekPosition();
    });

    document.getElementById("next").addEventListener("click", () => {
        if (currentSongIndex !== -1) playSong((currentSongIndex + 1) % songs.length);
    });
    document.getElementById("previous").addEventListener("click", () => {
        if (currentSongIndex !== -1) playSong((currentSongIndex - 1 + songs.length) % songs.length);
    });

    if (volumeControl) {
        volumeControl.min = "0";
        volumeControl.max = "100";
        volumeControl.value = "100";
        volumeControl.addEventListener("input", () => {
            audio.volume = Number(volumeControl.value) / 100;
        });
    }
}

main().catch(error => console.error("Player setup failed:", error));
