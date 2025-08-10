import { Audio } from 'expo-av';
import { Platform } from 'react-native';

export class BreathingAudioManager {
  private sound: Audio.Sound | null = null;
  private isLoaded: boolean = false;
  private isPlaying: boolean = false;

  async loadAudio(): Promise<boolean> {
    try {
      if (this.sound) {
        await this.unloadAudio();
      }

      const { sound } = await Audio.Sound.createAsync(
        require('../assets/sounds/br_1.mp3'),
        {
          shouldPlay: false,
          isLooping: true,
          volume: 0.7,
        }
      );

      this.sound = sound;
      this.isLoaded = true;
      return true;
    } catch (error) {
      console.error('Failed to load breathing audio:', error);
      return false;
    }
  }

  async unloadAudio(): Promise<void> {
    try {
      if (this.sound) {
        await this.sound.unloadAsync();
        this.sound = null;
        this.isLoaded = false;
        this.isPlaying = false;
      }
    } catch (error) {
      console.error('Failed to unload breathing audio:', error);
    }
  }

  async playAudio(): Promise<boolean> {
    try {
      if (!this.isLoaded || !this.sound) {
        const loaded = await this.loadAudio();
        if (!loaded) return false;
      }

      if (this.sound && !this.isPlaying) {
        await this.sound.playAsync();
        this.isPlaying = true;
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to play breathing audio:', error);
      return false;
    }
  }

  async pauseAudio(): Promise<boolean> {
    try {
      if (this.sound && this.isPlaying) {
        await this.sound.pauseAsync();
        this.isPlaying = false;
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to pause breathing audio:', error);
      return false;
    }
  }

  async stopAudio(): Promise<boolean> {
    try {
      if (this.sound) {
        await this.sound.stopAsync();
        this.isPlaying = false;
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to stop breathing audio:', error);
      return false;
    }
  }

  async setVolume(volume: number): Promise<boolean> {
    try {
      if (this.sound && volume >= 0 && volume <= 1) {
        await this.sound.setVolumeAsync(volume);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to set breathing audio volume:', error);
      return false;
    }
  }

  getIsPlaying(): boolean {
    return this.isPlaying;
  }

  getIsLoaded(): boolean {
    return this.isLoaded;
  }
}

// Create and export a singleton instance
export const breathingAudio = new BreathingAudioManager();