// Music Player Control Script
// 可在所有頁面共用的音樂播放器控制邏輯

(function() {
    // Music Player Control
    const audio = document.getElementById('bgMusic');
    const player = document.getElementById('musicPlayer');
    const minimalBtn = document.getElementById('minimalBtn');
    const closePlayerBtn = document.getElementById('closePlayer');
    const playPauseBtn = document.getElementById('playPauseBtn');
    const playIcon = document.getElementById('playIcon');
    const pauseIcon = document.getElementById('pauseIcon');
    const progressBar = document.getElementById('progressBar');
    const progressFill = document.getElementById('progressFill');
    const currentTimeEl = document.getElementById('currentTime');
    const durationEl = document.getElementById('duration');
    const volumeSlider = document.getElementById('volumeSlider');
    const volumeFill = document.getElementById('volumeFill');
    const volumeToggle = document.getElementById('volumeToggle');
    
    if (!audio || !player) return; // 如果元素不存在則退出
    
    // Initial volume (will fade in)
    audio.volume = 0;
    volumeFill.style.width = '70%';
    let targetVolume = 0.7;
    let isFadingIn = false;
    
    // Expand/Collapse player
    if (minimalBtn) {
        minimalBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            player.classList.remove('collapsed');
            player.classList.add('expanded');
        });
    }
    
    if (closePlayerBtn) {
        closePlayerBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            player.classList.remove('expanded');
            player.classList.add('collapsed');
        });
    }
    
    // Click outside to close (mobile only)
    const playerBackdrop = document.getElementById('playerBackdrop');
    
    function handleClickOutside(e) {
        if (window.innerWidth <= 768 && player.classList.contains('expanded')) {
            if (!player.contains(e.target) && e.target !== playerBackdrop) {
                player.classList.remove('expanded');
                player.classList.add('collapsed');
            }
        }
    }
    
    if (playerBackdrop) {
        playerBackdrop.addEventListener('click', () => {
            if (window.innerWidth <= 768) {
                player.classList.remove('expanded');
                player.classList.add('collapsed');
            }
        });
    }
    
    document.addEventListener('click', handleClickOutside);
    
    // Prevent player clicks from closing
    player.addEventListener('click', (e) => {
        e.stopPropagation();
    });
    
    // Play/Pause toggle
    if (playPauseBtn) {
        playPauseBtn.addEventListener('click', () => {
            if (audio.paused) {
                audio.play();
                if (playIcon) playIcon.style.display = 'none';
                if (pauseIcon) pauseIcon.style.display = 'block';
            } else {
                audio.pause();
                if (playIcon) playIcon.style.display = 'block';
                if (pauseIcon) pauseIcon.style.display = 'none';
            }
        });
    }
    
    // Time formatting
    function formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }
    
    // Update progress bar
    audio.addEventListener('timeupdate', () => {
        const progress = (audio.currentTime / audio.duration) * 100;
        if (progressFill) progressFill.style.width = `${progress}%`;
        if (currentTimeEl) currentTimeEl.textContent = formatTime(audio.currentTime);
    });
    
    // Update duration
    audio.addEventListener('loadedmetadata', () => {
        if (durationEl) durationEl.textContent = formatTime(audio.duration);
    });
    
    // Progress bar click
    if (progressBar) {
        progressBar.addEventListener('click', (e) => {
            const rect = progressBar.getBoundingClientRect();
            const percent = (e.clientX - rect.left) / rect.width;
            audio.currentTime = percent * audio.duration;
        });
    }
    
    // Volume control
    if (volumeSlider) {
        volumeSlider.addEventListener('click', (e) => {
            const rect = volumeSlider.getBoundingClientRect();
            const percent = (e.clientX - rect.left) / rect.width;
            targetVolume = Math.max(0, Math.min(1, percent));
            audio.volume = targetVolume;
            if (volumeFill) volumeFill.style.width = `${targetVolume * 100}%`;
        });
    }
    
    // Volume toggle
    let previousVolume = 0.7;
    if (volumeToggle) {
        volumeToggle.addEventListener('click', () => {
            if (audio.volume > 0) {
                previousVolume = audio.volume;
                audio.volume = 0;
                targetVolume = 0;
                if (volumeFill) volumeFill.style.width = '0%';
            } else {
                audio.volume = previousVolume;
                targetVolume = previousVolume;
                if (volumeFill) volumeFill.style.width = `${previousVolume * 100}%`;
            }
        });
    }
    
    // Fade in volume function
    function fadeInVolume() {
        if (isFadingIn) return;
        isFadingIn = true;
        const duration = 2000; // 2 seconds
        const startVolume = 0;
        const endVolume = targetVolume;
        const startTime = Date.now();
        
        function updateVolume() {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            audio.volume = startVolume + (endVolume - startVolume) * progress;
            
            if (progress < 1) {
                requestAnimationFrame(updateVolume);
            } else {
                isFadingIn = false;
            }
        }
        
        updateVolume();
    }
    
    // 此頁面不自動播放，使用者可手動點擊播放鈕
    
    // Mobile: default collapsed
    if (window.innerWidth <= 480) {
        player.classList.add('collapsed');
        player.classList.remove('expanded');
    }
})();
