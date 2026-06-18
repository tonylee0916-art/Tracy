// 導航列功能
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        hamburger.classList.toggle('active');
    });

    // 點擊選單項目後關閉選單
    document.querySelectorAll('.nav-menu a').forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            hamburger.classList.remove('active');
        });
    });
}

// 燈箱功能
let currentImageIndex = 0;
let currentImages = [];
let currentGalleryIndex = 0;

function openLightbox(index, images, galleryIndex = 0) {
    currentImageIndex = index;
    currentImages = images;
    currentGalleryIndex = galleryIndex;
    const lightbox = document.getElementById('lightbox');
    if (lightbox) {
        lightbox.classList.add('active');
        updateLightboxImage();
        document.body.style.overflow = 'hidden';
    }
}

function closeLightbox() {
    const lightbox = document.getElementById('lightbox');
    if (lightbox) {
        lightbox.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
}

function getCurrentGallery() {
    if (currentImages.length === 0 || currentImageIndex >= currentImages.length) {
        return [];
    }

    const currentImage = currentImages[currentImageIndex];
    if (Array.isArray(currentImage.gallery) && currentImage.gallery.length > 0) {
        return currentImage.gallery;
    }

    return [
        {
            src: currentImage.src,
            label: '封面'
        }
    ];
}

/** 專輯說明中第一行與標題重複，燈箱只顯示其後行（發行資訊等） */
function getLightboxMetaHtml(description) {
    if (!description || typeof description !== 'string') return '';
    const parts = description.split('<br>');
    if (parts.length < 2) return '';
    return parts.slice(1).join('<br>');
}

function renderLightboxGallery(gallery, albumTitle) {
    const galleryContainer = document.getElementById('lightbox-gallery');
    if (!galleryContainer) return;

    if (!Array.isArray(gallery) || gallery.length <= 1) {
        galleryContainer.innerHTML = '';
        galleryContainer.classList.remove('active');
        return;
    }

    galleryContainer.classList.add('active');
    galleryContainer.innerHTML = gallery.map((image, index) => `
        <button
            type="button"
            class="lightbox-thumb${index === currentGalleryIndex ? ' active' : ''}"
            data-gallery-index="${index}"
            aria-label="${albumTitle} ${image.label}"
        >
            <img src="${image.src}" alt="${albumTitle} ${image.label}">
            <span>${image.label}</span>
        </button>
    `).join('');

    galleryContainer.querySelectorAll('.lightbox-thumb').forEach((button) => {
        button.addEventListener('click', (event) => {
            event.stopPropagation();
            currentGalleryIndex = Number(button.dataset.galleryIndex);
            updateLightboxImage(true);
        });
    });
}

function updateLightboxImage(fade = false) {
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');

    if (currentImages.length > 0 && currentImageIndex < currentImages.length) {
        const currentImage = currentImages[currentImageIndex];
        const gallery = getCurrentGallery();
        const safeGalleryIndex = Math.min(currentGalleryIndex, gallery.length - 1);
        const activeImage = gallery[safeGalleryIndex];
        currentGalleryIndex = safeGalleryIndex;

        const applyImage = () => {
            if (lightboxImg) {
                lightboxImg.src = activeImage.src;
                lightboxImg.alt = `${currentImage.title || ''} ${activeImage.label || ''}`.trim();
            }
            if (lightboxCaption) {
                const metaInner = getLightboxMetaHtml(currentImage.description);
                const metaBlock = metaInner
                    ? `<p class="lightbox-meta">${metaInner}</p>`
                    : '';
                if (gallery.length > 1) {
                    const imageLabel = activeImage.label || '';
                    const imageCount = ` ${safeGalleryIndex + 1} / ${gallery.length}`;
                    lightboxCaption.innerHTML = `
                        <h3>${currentImage.title || ''}</h3>
                        ${metaBlock}
                        <p class="lightbox-thumb-label">${imageLabel}${imageCount}</p>
                    `;
                    lightboxCaption.style.display = 'block';
                } else {
                    const hasText =
                        (currentImage.title || '').trim() || metaInner;
                    lightboxCaption.innerHTML = hasText
                        ? `<h3>${currentImage.title || ''}</h3>${metaBlock}`
                        : '';
                    lightboxCaption.style.display = hasText ? 'block' : 'none';
                }
            }
            renderLightboxGallery(gallery, currentImage.title || '');
        };

        if (fade && lightboxImg) {
            lightboxImg.classList.add('fading');
            setTimeout(() => {
                applyImage();
                lightboxImg.classList.remove('fading');
            }, 200);
        } else {
            applyImage();
        }
    }
}

function showNextImage() {
    if (currentImages.length > 0) {
        currentImageIndex = (currentImageIndex + 1) % currentImages.length;
        currentGalleryIndex = 0;
        updateLightboxImage();
    }
}

function showPrevImage() {
    if (currentImages.length > 0) {
        currentImageIndex = (currentImageIndex - 1 + currentImages.length) % currentImages.length;
        currentGalleryIndex = 0;
        updateLightboxImage();
    }
}

// 燈箱事件監聽
document.addEventListener('DOMContentLoaded', () => {
    const lightbox = document.getElementById('lightbox');
    const closeBtn = document.querySelector('.close-lightbox');
    const prevBtn = document.querySelector('.prev');
    const nextBtn = document.querySelector('.next');

    if (closeBtn) {
        closeBtn.addEventListener('click', closeLightbox);
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', showPrevImage);
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', showNextImage);
    }

    if (lightbox) {
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) {
                closeLightbox();
            }
        });
    }

    // 鍵盤控制
    document.addEventListener('keydown', (e) => {
        const lightbox = document.getElementById('lightbox');
        if (lightbox && lightbox.classList.contains('active')) {
            if (e.key === 'Escape') {
                closeLightbox();
            } else if (e.key === 'ArrowLeft') {
                showPrevImage();
            } else if (e.key === 'ArrowRight') {
                showNextImage();
            }
        }
    });
});

// 平滑滾動
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// 圖片懶加載優化
if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                if (img.dataset.src) {
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                }
                observer.unobserve(img);
            }
        });
    });

    document.querySelectorAll('img[data-src]').forEach(img => {
        imageObserver.observe(img);
    });
}

// 導航列滾動效果
let lastScroll = 0;
const navbar = document.querySelector('.navbar');

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    if (navbar) {
        if (currentScroll <= 0) {
            navbar.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
        } else {
            navbar.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.3)';
        }
    }
    
    lastScroll = currentScroll;
});

// 背景音樂自動播放與跨頁面持續播放
(function() {
    let musicStarted = false;
    let musicPlayPromise = null;

    const initBackgroundMusic = () => {
        const bgMusic = document.getElementById('bgMusic');
        if (!bgMusic) return;

        // 不循環，只播放一次
        bgMusic.loop = false;
        
        // 設置音量
        bgMusic.volume = 0.5;
        
        // 開始播放音樂（使用 musicPlayed 確保整個 session 只自動播放一次）
        const startMusic = async () => {
            if (musicStarted) return;
            if (sessionStorage.getItem('musicPlayed')) return;
            
            try {
                await bgMusic.play();
                musicStarted = true;
                sessionStorage.setItem('musicPlayed', 'true');
            } catch (error) {
                console.log('播放音樂失敗:', error);
            }
        };

        // 監聽用戶交互事件（點擊、觸摸等），開始播放音樂
        const startMusicOnInteraction = () => {
            if (!musicStarted) {
                startMusic();
            }
        };

        // 監聽影片播放事件（當影片開始播放時，解鎖音訊播放）
        document.addEventListener('videoPlayed', () => {
            if (!musicStarted) {
                // 影片播放後立即嘗試播放音樂
                setTimeout(() => {
                    startMusic();
                }, 100);
            }
        });

        // 立即嘗試播放（桌機版通常可以自動播放）
        startMusic();

        // 添加多種交互事件監聽器（確保手機版也能播放）
        document.addEventListener('click', startMusicOnInteraction, { once: true });
        document.addEventListener('touchstart', startMusicOnInteraction, { once: true });
        document.addEventListener('touchend', startMusicOnInteraction, { once: true });
        document.addEventListener('scroll', startMusicOnInteraction, { once: true });
        document.addEventListener('mousemove', startMusicOnInteraction, { once: true });
        document.addEventListener('keydown', startMusicOnInteraction, { once: true });
        
        // 確保所有影片都能自動播放並觸發音樂
        const setupVideos = () => {
            document.querySelectorAll('video').forEach(video => {
                // 確保影片設置正確
                video.muted = true;
                video.loop = true;
                video.playsInline = true;
                
                // 強制播放影片
                const playVideo = () => {
                    if (video.paused) {
                        video.play().catch(() => {
                            // 如果自動播放失敗，等待用戶交互
                        });
                    }
                };
                
                // 當影片載入數據時嘗試播放
                video.addEventListener('loadeddata', playVideo);
                
                // 當影片開始播放時，觸發音樂播放
                video.addEventListener('play', () => {
                    // 觸發自定義事件
                    const event = new Event('videoPlayed');
                    document.dispatchEvent(event);
                    // 立即嘗試播放音樂
                    if (!musicStarted) {
                        startMusic();
                    }
                });
                
                // 如果影片已經在播放，立即觸發音樂
                if (!video.paused) {
                    const event = new Event('videoPlayed');
                    document.dispatchEvent(event);
                    if (!musicStarted) {
                        startMusic();
                    }
                }
            });
        };
        
        // 設置影片
        setupVideos();
        
        // 監聽動態添加的影片
        const videoObserver = new MutationObserver(() => {
            setupVideos();
        });
        
        videoObserver.observe(document.body, {
            childList: true,
            subtree: true
        });

        // 在 window load 時再次嘗試播放（確保資源已載入）
        window.addEventListener('load', () => {
            if (!musicStarted) {
                // 先檢查是否有影片正在播放
                const playingVideo = Array.from(document.querySelectorAll('video')).find(v => !v.paused);
                if (playingVideo) {
                    // 如果有影片在播放，立即播放音樂
                    startMusic();
                } else {
                    // 否則再嘗試一次
                    setTimeout(() => {
                        startMusic();
                    }, 500);
                }
            }
        });
    };

    // DOM 載入完成後初始化
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            initBackgroundMusic();
            // 確保影片設置
            setTimeout(() => {
                const setupVideos = () => {
                    document.querySelectorAll('video').forEach(video => {
                        if (video.paused && video.readyState >= 2) {
                            video.play().catch(() => {});
                        }
                    });
                };
                setupVideos();
            }, 100);
        });
    } else {
        initBackgroundMusic();
        // 確保影片設置
        setTimeout(() => {
            const setupVideos = () => {
                document.querySelectorAll('video').forEach(video => {
                    if (video.paused && video.readyState >= 2) {
                        video.play().catch(() => {});
                    }
                });
            };
            setupVideos();
        }, 100);
    }

})();

// 防止圖片和影片下載
(function() {
    // 禁用右鍵選單
    document.addEventListener('contextmenu', function(e) {
        const target = e.target;
        if (target.tagName === 'IMG' || target.tagName === 'VIDEO' || target.closest('img') || target.closest('video')) {
            e.preventDefault();
            return false;
        }
    });

    // 禁用拖拽
    document.addEventListener('dragstart', function(e) {
        const target = e.target;
        if (target.tagName === 'IMG' || target.tagName === 'VIDEO' || target.closest('img') || target.closest('video')) {
            e.preventDefault();
            return false;
        }
    });

    // 禁用選取
    document.addEventListener('selectstart', function(e) {
        const target = e.target;
        if (target.tagName === 'IMG' || target.tagName === 'VIDEO' || target.closest('img') || target.closest('video')) {
            e.preventDefault();
            return false;
        }
    });

    // 禁用複製
    document.addEventListener('copy', function(e) {
        const target = e.target;
        if (target.tagName === 'IMG' || target.tagName === 'VIDEO' || target.closest('img') || target.closest('video')) {
            e.preventDefault();
            return false;
        }
    });

    // 禁用部分鍵盤快捷鍵（僅針對儲存和列印，不影響開發者工具）
    document.addEventListener('keydown', function(e) {
        // 禁用 Ctrl+S (儲存) - 僅在點擊圖片或影片時
        if (e.ctrlKey && e.key === 's') {
            const target = e.target;
            if (target.tagName === 'IMG' || target.tagName === 'VIDEO' || 
                document.querySelector('img:hover') || document.querySelector('video:hover')) {
                e.preventDefault();
                return false;
            }
        }
        // 禁用 Ctrl+P (列印) - 僅在點擊圖片或影片時
        if (e.ctrlKey && e.key === 'p') {
            const target = e.target;
            if (target.tagName === 'IMG' || target.tagName === 'VIDEO' || 
                document.querySelector('img:hover') || document.querySelector('video:hover')) {
                e.preventDefault();
                return false;
            }
        }
    });

    // 為所有圖片添加保護屬性
    function protectImages() {
        document.querySelectorAll('img').forEach(img => {
            img.setAttribute('draggable', 'false');
            img.style.userSelect = 'none';
            img.style.webkitUserSelect = 'none';
            img.style.mozUserSelect = 'none';
            img.style.msUserSelect = 'none';
            // 禁用圖片下載
            img.addEventListener('dragstart', function(e) {
                e.preventDefault();
                return false;
            });
        });
    }

    // 為所有影片添加保護屬性
    function protectVideos() {
        document.querySelectorAll('video').forEach(video => {
            video.setAttribute('draggable', 'false');
            video.setAttribute('controlsList', 'nodownload');
            video.setAttribute('disablePictureInPicture', 'true');
            video.style.userSelect = 'none';
            video.style.webkitUserSelect = 'none';
            video.style.mozUserSelect = 'none';
            video.style.msUserSelect = 'none';
            // 禁用影片下載
            video.addEventListener('dragstart', function(e) {
                e.preventDefault();
                return false;
            });
            // 禁用右鍵選單
            video.addEventListener('contextmenu', function(e) {
                e.preventDefault();
                return false;
            });
        });
    }

    // 初始保護
    protectImages();
    protectVideos();

    // 監聽動態添加的圖片和影片
    const mediaObserver = new MutationObserver(function(mutations) {
        protectImages();
        protectVideos();
    });

    mediaObserver.observe(document.body, {
        childList: true,
        subtree: true
    });
})();

// ============================================
// PARALLAX WATERMARK SCROLL EFFECT
// ============================================
(function() {
    const watermarks = document.querySelectorAll('.parallax-watermark');
    
    if (watermarks.length === 0) return;
    
    let ticking = false;
    
    function updateParallax() {
        const scrollY = window.pageYOffset || window.scrollY;
        const windowHeight = window.innerHeight;
        const documentHeight = document.documentElement.scrollHeight;
        const scrollProgress = scrollY / (documentHeight - windowHeight);
        
        watermarks.forEach((watermark, index) => {
            // Different parallax speeds for depth
            const speed = index === 0 ? 0.3 : index === 1 ? 0.5 : 0.4;
            const offset = scrollY * speed;
            
            // Get original position
            const rect = watermark.getBoundingClientRect();
            const originalTop = parseFloat(watermark.dataset.originalTop || rect.top + scrollY);
            const originalLeft = parseFloat(watermark.dataset.originalLeft || rect.left);
            
            // Store original position if not set
            if (!watermark.dataset.originalTop) {
                watermark.dataset.originalTop = originalTop;
                watermark.dataset.originalLeft = originalLeft;
            }
            
            // Apply parallax transform
            watermark.style.transform = `translate(calc(-50% + ${originalLeft - window.innerWidth / 2}px), calc(-50% + ${offset}px))`;
        });
        
        ticking = false;
    }
    
    function requestTick() {
        if (!ticking) {
            requestAnimationFrame(updateParallax);
            ticking = true;
        }
    }
    
    // Initialize positions
    window.addEventListener('load', () => {
        watermarks.forEach(watermark => {
            const rect = watermark.getBoundingClientRect();
            watermark.dataset.originalTop = rect.top + window.pageYOffset;
            watermark.dataset.originalLeft = rect.left;
        });
        updateParallax();
    });
    
    // Update on scroll
    window.addEventListener('scroll', requestTick, { passive: true });
    
    // Update on resize
    window.addEventListener('resize', () => {
        watermarks.forEach(watermark => {
            const rect = watermark.getBoundingClientRect();
            watermark.dataset.originalTop = rect.top + window.pageYOffset;
            watermark.dataset.originalLeft = rect.left;
        });
        updateParallax();
    });
})();

// Scroll to Top functionality
(function() {
    const scrollToTopBtn = document.getElementById('scrollToTop');
    
    if (!scrollToTopBtn) return;
    
    // Show/hide button based on scroll position
    window.addEventListener('scroll', function() {
        if (window.pageYOffset > 300) {
            scrollToTopBtn.classList.add('visible');
        } else {
            scrollToTopBtn.classList.remove('visible');
        }
    });
    
    // Smooth scroll to top when clicked
    scrollToTopBtn.addEventListener('click', function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
})();
