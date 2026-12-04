import React, { useEffect, useRef, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { usePalette } from '../../design-system/palette';
import { encodeVideoUrl } from '../../lib/utils/url';
import { PosterArt } from '../UI/PosterArt';

export type PreviewProps = { thumbnail?: string; videoUrl?: string; title: string };

/** Load a still only when the tile is near the viewport; never autoplay audio. */
export function ProfilePreview(props: PreviewProps) {
    return <Preview key={`${props.thumbnail}-${props.videoUrl}`} {...props} />;
}
function Preview({ thumbnail, videoUrl, title }: PreviewProps) {
    const p = usePalette();
    const [failedImage, setFailedImage] = useState(false);
    const [failedVideo, setFailedVideo] = useState(false);
    const [ready, setReady] = useState(false);
    const [near, setNear] = useState(true);
    const host = useRef<React.ElementRef<typeof View>>(null);
    const encodedUrl = encodeVideoUrl(videoUrl);

    useEffect(() => {
        const element = host.current as unknown as Element;
        if (!element || typeof IntersectionObserver === 'undefined') return;
        const observer = new IntersectionObserver(entries => {
            if (entries.some(entry => entry.isIntersecting)) { setNear(true); observer.disconnect(); }
        }, { rootMargin: '300px' });
        observer.observe(element);
        return () => observer.disconnect();
    }, []);

    const videoSrc = encodedUrl ? `${encodedUrl}#t=0.5` : undefined;

    return <View ref={host} style={StyleSheet.absoluteFill}>
        <PosterArt seed={title || 'clip'} isDark={p.isDark} glyph={!ready} />
        {thumbnail && !failedImage ? (
            <Image
                source={{ uri: thumbnail }}
                style={StyleSheet.absoluteFill}
                resizeMode="cover"
                onLoad={() => setReady(true)}
                onError={() => setFailedImage(true)}
            />
        ) : near && videoSrc && !failedVideo ? (
            React.createElement('video', {
                src: videoSrc,
                muted: true,
                playsInline: true,
                preload: 'auto',
                tabIndex: -1,
                'aria-hidden': true,
                controls: false,
                style: {
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    pointerEvents: 'none',
                    opacity: ready ? 1 : 0,
                    transition: 'opacity 0.2s ease',
                },
                onLoadedMetadata: (event: React.SyntheticEvent<HTMLVideoElement>) => {
                    const video = event.currentTarget;
                    if (Number.isFinite(video.duration) && video.duration > 0) {
                        const target = Math.min(Math.max(1.0, video.duration * 0.15), Math.max(0.1, video.duration - 0.2));
                        video.currentTime = target;
                    }
                    setReady(true);
                },
                onLoadedData: () => setReady(true),
                onCanPlay: () => setReady(true),
                onSeeked: (event: React.SyntheticEvent<HTMLVideoElement>) => {
                    event.currentTarget.pause();
                    setReady(true);
                },
                onError: () => {
                    setFailedVideo(true);
                    setReady(false);
                },
            })
        ) : null}
    </View>;
}
