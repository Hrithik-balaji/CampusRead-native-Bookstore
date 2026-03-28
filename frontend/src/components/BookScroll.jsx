import React, { useEffect, useRef, useState, useCallback, Fragment } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import Button from './ui/Button';
import './BookScroll.css';

const TOTAL_FRAMES = 40;

const getFrameUrl = (i) => {
    const num = String(i + 1).padStart(3, '0');
    return `/frames/ezgif-frame-${num}.jpg`;
};

const scenes = [
    {
        id: 'scene-0',
        text: 'Midnight Books',
        sub: 'Academic Excellence Redefined.',
        align: 'center',
        start: 0,
        peak: 0.06,
        end: 0.22,
    },
    {
        id: 'scene-1',
        text: 'Curated Sets\nfor Every Course.',
        sub: 'Find exactly what you need.',
        align: 'left',
        start: 0.22,
        peak: 0.35,
        end: 0.52,
    },
    {
        id: 'scene-2',
        text: 'Research. Study.\nSucceed.',
        sub: 'Your library, your way.',
        align: 'right',
        start: 0.52,
        peak: 0.65,
        end: 0.78,
    },
    {
        id: 'scene-3',
        text: 'Start Your\nSemester Now.',
        sub: null,
        align: 'center',
        isCta: true,
        start: 0.78,
        peak: 0.88,
        end: 1.0,
    },
];

const BookScroll = () => {
    const containerRef = useRef(null);
    const canvasRef = useRef(null);
    const imagesRef = useRef([]);
    const currentFrameRef = useRef(0);
    const rafRef = useRef(null);

    const [loaded, setLoaded] = useState(false);
    const [loadProgress, setLoadProgress] = useState(0);

    const { scrollYProgress } = useScroll({ target: containerRef });

    useEffect(() => {
        let loadedCount = 0;
        const images = [];

        for (let i = 0; i < TOTAL_FRAMES; i++) {
            const img = new Image();
            img.src = getFrameUrl(i);
            img.onload = () => {
                loadedCount++;
                setLoadProgress(Math.round((loadedCount / TOTAL_FRAMES) * 100));
                if (loadedCount === TOTAL_FRAMES) setLoaded(true);
            };
            img.onerror = () => {
                loadedCount++;
                if (loadedCount === TOTAL_FRAMES) setLoaded(true);
            };
            images.push(img);
        }
        imagesRef.current = images;
    }, []);

    const drawFrame = useCallback((index) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const img = imagesRef.current[index];
        if (!img || !img.complete || !img.naturalWidth) return;

        const cw = canvas.width;
        const ch = canvas.height;
        ctx.clearRect(0, 0, cw, ch);

        const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
        const drawW = img.naturalWidth * scale;
        const drawH = img.naturalHeight * scale;
        const dx = (cw - drawW) / 2;
        const dy = (ch - drawH) / 2;

        ctx.drawImage(img, dx, dy, drawW, drawH);
    }, []);

    useEffect(() => {
        const resize = () => {
            const canvas = canvasRef.current;
            if (!canvas) return;
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            drawFrame(currentFrameRef.current);
        };
        resize();
        window.addEventListener('resize', resize);
        return () => window.removeEventListener('resize', resize);
    }, [drawFrame]);

    useEffect(() => {
        const unsubscribe = scrollYProgress.on('change', (latest) => {
            const targetFrame = Math.round(latest * (TOTAL_FRAMES - 1));
            const clampedFrame = Math.max(0, Math.min(TOTAL_FRAMES - 1, targetFrame));

            if (rafRef.current) cancelAnimationFrame(rafRef.current);
            rafRef.current = requestAnimationFrame(() => {
                currentFrameRef.current = clampedFrame;
                if (loaded) drawFrame(clampedFrame);
            });
        });
        return () => {
            unsubscribe();
            if (rafRef.current) cancelAnimationFrame(rafRef.current);
        };
    }, [scrollYProgress, loaded, drawFrame]);

    return (
        <div className="book-scroll-container" ref={containerRef}>
            <div className="book-scroll-sticky">
                {!loaded && (
                    <div className="book-loader">
                        <div className="book-loader__ring">
                             <svg viewBox="0 0 50 50" style={{ width: '100%', height: '100%' }}>
                                <circle cx="25" cy="25" r="20" fill="none" stroke="var(--bg-raised)" strokeWidth="4" />
                                <circle cx="25" cy="25" r="20" fill="none" stroke="var(--gold-500)" strokeWidth="4" strokeDasharray="31.4 31.4" strokeLinecap="round">
                                    <animateTransform attributeName="transform" type="rotate" from="0 25 25" to="360 25 25" dur="1s" repeatCount="indefinite" />
                                </circle>
                             </svg>
                        </div>
                        <p className="book-loader__text">Archiving Knowledge… {loadProgress}%</p>
                    </div>
                )}

                <canvas ref={canvasRef} className="book-canvas" style={{ opacity: loaded ? 1 : 0 }} />

                {loaded && scenes.map((scene) => (
                    <SceneOverlay key={scene.id} scene={scene} scrollYProgress={scrollYProgress} />
                ))}

                <motion.div className="scroll-hint" style={{ opacity: useTransform(scrollYProgress, [0, 0.05], [1, 0]) }}>
                    <span>Explore Catalog</span>
                    <div className="scroll-hint__line" />
                </motion.div>
            </div>
        </div>
    );
};

const SceneOverlay = ({ scene, scrollYProgress }) => {
    const { text, sub, align, isCta, start, peak, end } = scene;
    
    // Ensure the range is strictly increasing to prevent Framer Motion crashes
    const range = [start, peak, Math.max(peak + 0.001, Math.min(end - 0.001, peak + 0.01)), end];
    const opacity = useTransform(scrollYProgress, range, [0, 1, 1, 0]);
    const y = useTransform(scrollYProgress, [start, peak, end], [40, 0, -40]);

    const alignClass = align === 'left' ? 'scene-overlay--left' : align === 'right' ? 'scene-overlay--right' : 'scene-overlay--center';

    return (
        <motion.div className={`scene-overlay ${alignClass}`} style={{ opacity, y }}>
            <h2 className="scene-overlay__title">
                {text.split('\n').map((line, i) => (
                    <Fragment key={i}>
                        {line}
                        {i < text.split('\n').length - 1 && <br />}
                    </Fragment>
                ))}
            </h2>
            {sub && <p className="scene-overlay__sub">{sub}</p>}
            {isCta && (
                <div className="scene-overlay__cta">
                    <Button variant="primary" size="lg" onClick={() => document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })}>
                        Explore the Collection →
                    </Button>
                </div>
            )}
        </motion.div>
    );
};

export default BookScroll;
