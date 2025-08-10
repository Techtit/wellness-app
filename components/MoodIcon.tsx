import React from 'react';
import { Image, ImageStyle } from 'react-native';
import { MoodEntry } from '../types';

const moodImages = {
  terrible: require('../assets/images/moods/Agitated.jpeg'),
  bad: require('../assets/images/moods/Cranky.jpeg'),
  neutral: require('../assets/images/moods/Neutral.jpeg'),
  good: require('../assets/images/moods/Still sleepy.jpeg'),
  great: require('../assets/images/moods/Happy.jpeg'),
};

interface MoodIconProps {
  mood: MoodEntry['mood'];
  size?: number;
  style?: ImageStyle;
}

export const MoodIcon: React.FC<MoodIconProps> = ({ mood, size = 24, style }) => {
  const imageSource = moodImages[mood];
  
  if (!imageSource) {
    return null;
  }

  return (
    <Image
      source={imageSource}
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
        },
        style,
      ]}
      resizeMode="cover"
    />
  );
};
