import React, { memo, useEffect, useRef, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { usePalette } from '../../design-system/palette';
import { encodeVideoUrl } from '../../lib/utils/url';
import { PosterArt } from '../UI/PosterArt';

export interface VideoThumbnailProps {
    thumbnailUrl?: string | null;
    videoUrl?: string | null;
    title?: string;
    style?: any;
    resizeMode?: 'cover' | 'contain';
    keyTimeSeconds?: number;
    onError?: () => void;
}

export const VideoThumbnail = memo(({
    thumbnailUrl,
    videoUrl,
    title = 'video',
    style,
    resizeMode = 'cover',
    keyTimeSeconds,
    onError,
}: VideoThumbnailProps) => {
    const p = usePalette();
    const [failedImage, setFailedImage] = useState(false);
    const [failedVideo, setFailedVideo] = useState(false);
    const [ready, setReady] = useState(false);
    const host = useRef<React.ElementRef<typeof View>>(null);
    const [near, setNear] = useState(true);

    const hasRealThumb = !!thumbnailUrl && !/picsum\.photos|pravatar\.cc/.test(thumbnailUrl);
    const encodedUrl = encodeVideoUrl(videoUrl);

    useEffect(() => {
        setFailedImage(false);
        setFailedVideo(false);
        setReady(false);
    }, [thumbnailUrl, videoUrl]);

    useEffect(() => {
        const element = host.current as unknown as Element;
        if (!element || typeof IntersectionObserver === 'undefined') return;
        const observer = new IntersectionObserver(entries => {
            if (entries.some(entry => entry.isIntersecting)) {
                setNear(true);
                observer.disconnect();
            }
        }, { rootMargin: '300px' });
        observer.observe(element);
        return () => observer.disconnect();
    }, []);

    const defaultTime = typeof keyTimeSeconds === 'number' && keyTimeSeconds >= 0 ? keyTimeSeconds : 1.0;
    const videoSrc = encodedUrl ? `${encodedUrl}#t=${defaultTime}` : undefined;

    return (
        <View ref={host} style={[styles.container, style]}>
            {/* Neutral skeleton / fallback poster underneath */}
            <PosterArt seed={title} isDark={p.isDark} glyph={!hasRealThumb && !ready} />
            {hasRealThumb && !failedImage ? (
                <Image
                    source={{ uri: thumbnailUrl! }}
                    style={[StyleSheet.absoluteFill, styles.loadedMedia]}
                    resizeMode={resizeMode}
                    onLoad={() => setReady(true)}
                    onError={() => {
                        setFailedImage(true);
                        if (!videoUrl) onError?.();
                    }}
                />
            ) : near && videoSrc && !failedVideo ? (
                React.createElement('video', {
                    src: videoSrc,
                    muted: true,
                    playsInline: true,
                    preload: 'metadata',
                    tabIndex: -1,
                    'aria-hidden': true,
                    controls: false,
                    crossOrigin: 'anonymous',
                    style: {
                        position: 'absolute',
                        inset: 0,
                        width: '100%',
                        height: '100%',
                        objectFit: resizeMode,
                        pointerEvents: 'none',
                        zIndex: 1,
                        opacity: ready ? 1 : 0,
                        transition: 'opacity 0.2s ease',
                    },
                    onLoadedMetadata: (event: React.SyntheticEvent<HTMLVideoElement>) => {
                        const video = event.currentTarget;
                        if (Number.isFinite(video.duration) && video.duration > 0) {
                            const target = typeof keyTimeSeconds === 'number'
                                ? Math.min(Math.max(0.1, keyTimeSeconds), Math.max(0.1, video.duration - 0.1))
                                : Math.min(Math.max(1.0, video.duration * 0.15), Math.max(0.1, video.duration - 0.2));
                            video.currentTime = target;
                        }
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
                        onError?.();
                    },
                })
            ) : null}
        </View>
    );
});
VideoThumbnail.displayName = 'VideoThumbnail';

const styles = StyleSheet.create({
    container: {
        ...(StyleSheet.absoluteFill as any),
        overflow: 'hidden',
    },
    loadedMedia: {
        zIndex: 1,
    },
});
