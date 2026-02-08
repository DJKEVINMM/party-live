(function() {
    "use strict";

    const API_KEY_LYRICS = "1637b78dc3b129e6843ed674489a92d0";
    const TIME_TO_REFRESH = 10000;

    const playButton = document.querySelector(".player-button-play");
    const songNow = document.querySelector(".song-now");
    const playerArtwork = document.querySelector(".player-artwork img");
    const playerCoverImg = document.querySelector(".player-cover-image");
    const visualizerContainer = document.querySelector(".visualizer");
    const lyricsContent = document.getElementById("lyrics");
    const history = document.getElementById("history");

    let currentSongPlaying = "";
    let timeoutId;

    const audio = new Audio();
    audio.crossOrigin = "anonymous";
    let hasVisualizer = false;

    const station = {
        name: "Radio Party",
        description: "La mejor música 24/7",
        album: "https://i.imgur.com/TJq6rYB.png", // artwork
        cover: "https://i.imgur.com/TJq6rYB.png", // cover grande
        stream_url: "https://miestacion.turadioonline.com.ar:8286/stream", // reemplaza con tu stream
    };

    const icons = {
        play: "▶️",
        pause: "⏸️",
    };

    function handlePlayPause() {
        if (audio.paused) playAudio();
        else pauseAudio();
    }

    function playAudio() {
        audio.play();
        playButton.textContent = icons.pause;
        if (!hasVisualizer) visualizer(audio, visualizerContainer);
    }

    function pauseAudio() {
        audio.pause();
        playButton.textContent = icons.play;
    }

    playButton.addEventListener("click", handlePlayPause);

    audio.src = station.stream_url;

    function visualizer(audio, container) {
        const ctx = new AudioContext();
        const source = ctx.createMediaElementSource(audio);
        const analyzer = ctx.createAnalyser();
        source.connect(analyzer);
        source.connect(ctx.destination);
        const freqData = new Uint8Array(analyzer.frequencyBinCount);
        const canvas = document.createElement("canvas");
        container.appendChild(canvas);
        const canvasCtx = canvas.getContext("2d");

        function render() {
            canvas.width = container.clientWidth;
            canvas.height = container.clientHeight;
            analyzer.getByteFrequencyData(freqData);
            canvasCtx.clearRect(0, 0, canvas.width, canvas.height);

            const bars = 40;
            for (let i = 0; i < bars; i++) {
                const value = freqData[i];
                const barHeight = value;
                const barWidth = canvas.width / bars;
                canvasCtx.fillStyle = "white";
                canvasCtx.fillRect(i * barWidth, canvas.height - barHeight, barWidth, barHeight);
            }
            requestAnimationFrame(render);
        }
        render();
        hasVisualizer = true;
    }

    async function getLyrics(artist, title) {
        try {
            const res = await fetch(`https://api.vagalume.com.br/search.php?apikey=${API_KEY_LYRICS}&art=${encodeURIComponent(artist)}&mus=${encodeURIComponent(title)}`);
            const data = await res.json();
            if (data.type === "exact" || data.type === "aprox") return data.mus[0].text;
            return "Letra no disponible";
        } catch {
            return "Letra no disponible";
        }
    }

    function updateUI(song) {
        songNow.querySelector(".song-name").textContent = song.title;
        songNow.querySelector(".song-artist").textContent = song.artist;

        playerArtwork.src = song.album;
        playerCoverImg.src = song.cover;

        getLyrics(song.artist, song.title).then(lyrics => {
            lyricsContent.innerHTML = lyrics.replace(/\n/g, "<br>");
        });
    }

    function fetchSong() {
        // Aquí podrías reemplazarlo con tu API o JSON de la radio
        const currentSong = {
            title: "Canción de prueba",
            artist: "Artista de prueba",
            album: station.album,
            cover: station.cover
        };

        if (currentSong.title !== currentSongPlaying) {
            currentSongPlaying = currentSong.title;
            updateUI(currentSong);
        }

        timeoutId = setTimeout(fetchSong, TIME_TO_REFRESH);
    }

    window.addEventListener("DOMContentLoaded", () => {
        document.body.classList.remove("preload");
        fetchSong();
    });
})();
