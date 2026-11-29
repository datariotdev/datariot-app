import React, { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import { usePalette } from '../../design-system/palette';
import { PosterArt } from '../UI/PosterArt';
import { encodeVideoUrl } from '../../lib/utils/url';

type PreviewProps = { thumbnail?: string; videoUrl?: string; title: string };

function VideoStill({ url }: { url: string }) {
    const encoded = encodeVideoUrl(url) || url;
    const player = useVideoPlayer(encoded, instance => {
        instance.muted = true;
        instance.pause();
        instance.currentTime = 0.5;
    });
    return <VideoView player={player} nativeControls={false} contentFit="cover" style={StyleSheet.absoluteFill} />;
}

export function ProfilePreview({ thumbnail, videoUrl, title }: PreviewProps) {
    const p = usePalette();
    const [failedImage, setFailedImage] = useState<string>();
    return <View style={[StyleSheet.absoluteFill, { backgroundColor: p.cardHigh }]}>
        <PosterArt seed={title || 'clip'} isDark={p.isDark} glyph={true} />
        {thumbnail && thumbnail !== failedImage ? (
            <Image source={{ uri: thumbnail }} resizeMode="cover" style={StyleSheet.absoluteFill} onError={() => setFailedImage(thumbnail)} />
        ) : videoUrl ? (
            <VideoStill key={videoUrl} url={videoUrl} />
        ) : null}
    </View>;
}
