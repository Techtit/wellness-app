import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, Image, Platform } from 'react-native';
import { Music, Play, ExternalLink } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useAppStore } from '@/store/appStore';
import * as Haptics from 'expo-haptics';

interface MoodMusicWidgetProps {
  compact?: boolean;
}

// Mock Spotify playlists based on mood
const moodPlaylists = {
  terrible: {
    name: "Calm & Soothing",
    description: "Gentle music to help you feel better",
    imageUrl: "https://images.unsplash.com/photo-1571330735066-03aaa9429d89?q=80&w=200&auto=format&fit=crop",
    trackCount: 25,
  },
  bad: {
    name: "Uplifting Vibes",
    description: "Music to lift your spirits",
    imageUrl: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?q=80&w=200&auto=format&fit=crop",
    trackCount: 18,
  },
  neutral: {
    name: "Balanced Energy",
    description: "Keep your day steady and focused",
    imageUrl: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?q=80&w=200&auto=format&fit=crop",
    trackCount: 22,
  },
  good: {
    name: "Good Mood Boost",
    description: "Enhance your positive energy",
    imageUrl: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=200&auto=format&fit=crop",
    trackCount: 20,
  },
  great: {
    name: "Euphoric Mix",
    description: "Celebrate your amazing mood",
    imageUrl: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=200&auto=format&fit=crop",
    trackCount: 15,
  },
};

export default function MoodMusicWidget({ compact = false }: MoodMusicWidgetProps) {
  const { moodEntries } = useAppStore();
  const [currentMood, setCurrentMood] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  
  useEffect(() => {
    // Get the most recent mood entry
    if (moodEntries.length > 0) {
      setCurrentMood(moodEntries[0].mood);
    }
  }, [moodEntries]);
  
  const getCurrentPlaylist = () => {
    if (!currentMood || !(currentMood in moodPlaylists)) {
      return moodPlaylists.neutral;
    }
    return moodPlaylists[currentMood as keyof typeof moodPlaylists];
  };
  
  const togglePlay = () => {
    // Provide haptic feedback
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    
    setIsPlaying(!isPlaying);
    // In a real app, this would connect to Spotify API
  };
  
  const openSpotify = () => {
    // Provide haptic feedback
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
    // In a real app, this would open Spotify with the specific playlist
    console.log('Opening Spotify with playlist:', getCurrentPlaylist().name);
  };
  
  const playlist = getCurrentPlaylist();
  
  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <View style={styles.compactHeader}>
          <Music size={16} color={Colors.light.primary} />
          <Text style={styles.compactTitle}>Mood Music</Text>
        </View>
        <View style={styles.compactContent}>
          <Text style={styles.compactPlaylistName} numberOfLines={1}>
            {playlist.name}
          </Text>
          <Pressable 
            style={styles.compactPlayButton}
            onPress={togglePlay}
          >
            <Play size={16} color="white" />
          </Pressable>
        </View>
      </View>
    );
  }
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Mood-Based Music</Text>
        {currentMood && (
          <View style={styles.moodBadge}>
            <Text style={styles.moodText}>
              {currentMood.charAt(0).toUpperCase() + currentMood.slice(1)}
            </Text>
          </View>
        )}
      </View>
      
      <View style={styles.playlistContainer}>
        <Image 
          source={{ uri: playlist.imageUrl }}
          style={styles.playlistImage}
        />
        
        <View style={styles.playlistInfo}>
          <Text style={styles.playlistName}>{playlist.name}</Text>
          <Text style={styles.playlistDescription}>{playlist.description}</Text>
          <Text style={styles.trackCount}>{playlist.trackCount} tracks</Text>
        </View>
      </View>
      
      <View style={styles.controls}>
        <Pressable 
          style={[styles.playButton, isPlaying && styles.pauseButton]}
          onPress={togglePlay}
        >
          <Play size={20} color="white" />
          <Text style={styles.playButtonText}>
            {isPlaying ? 'Pause' : 'Play'}
          </Text>
        </Pressable>
        
        <Pressable 
          style={styles.spotifyButton}
          onPress={openSpotify}
        >
          <ExternalLink size={18} color={Colors.light.text} />
          <Text style={styles.spotifyButtonText}>Open in Spotify</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.light.card,
    borderRadius: 16,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.light.text,
  },
  moodBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: Colors.light.primary,
    borderRadius: 12,
  },
  moodText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'white',
  },
  playlistContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  playlistImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginRight: 12,
  },
  playlistInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  playlistName: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.light.text,
    marginBottom: 4,
  },
  playlistDescription: {
    fontSize: 14,
    color: Colors.light.subtext,
    marginBottom: 4,
  },
  trackCount: {
    fontSize: 12,
    color: Colors.light.subtext,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  playButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.light.primary,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    flex: 1,
    marginRight: 8,
    gap: 8,
  },
  pauseButton: {
    backgroundColor: '#FF4757',
  },
  playButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
  },
  spotifyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.light.background,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    flex: 1,
    marginLeft: 8,
    gap: 8,
  },
  spotifyButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.light.text,
  },
  compactContainer: {
    backgroundColor: Colors.light.card,
    borderRadius: 12,
    padding: 12,
    height: 120,
  },
  compactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  compactTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.light.text,
  },
  compactContent: {
    alignItems: 'center',
    justifyContent: 'space-between',
    flex: 1,
  },
  compactPlaylistName: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 8,
  },
  compactPlayButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.light.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
