import React, { useRef, useEffect } from 'react';
import { View, StyleSheet, Animated, Dimensions } from 'react-native';
import Colors from '@/constants/colors';

interface AlarmParticlesProps {
  isAlarmSoon: boolean;
}

// Create multiple particles with different animations
const NUM_PARTICLES = 12;

export default function AlarmParticles({ isAlarmSoon }: AlarmParticlesProps) {
  // Create refs for all particles
  const particleAnims = useRef(
    Array.from({ length: NUM_PARTICLES }, () => ({
      position: new Animated.ValueXY({ x: 0, y: 0 }),
      opacity: new Animated.Value(0),
      scale: new Animated.Value(0),
      rotation: new Animated.Value(0),
    }))
  ).current;
  
  // Screen dimensions for particle movement
  const { width, height } = Dimensions.get('window');
  const maxDistance = Math.min(width, height) * 0.4;
  
  useEffect(() => {
    // Start particle animations
    particleAnims.forEach((anim, index) => {
      // Reset values
      anim.position.setValue({ x: 0, y: 0 });
      anim.opacity.setValue(0);
      anim.scale.setValue(0);
      anim.rotation.setValue(0);
      
      // Random angle for particle movement
      const angle = (Math.PI * 2 * index) / NUM_PARTICLES;
      
      // Random distance for particle movement (shorter for non-alarm-soon)
      const distance = maxDistance * (0.3 + Math.random() * 0.7) * (isAlarmSoon ? 1 : 0.6);
      
      // Calculate end position
      const endX = Math.cos(angle) * distance;
      const endY = Math.sin(angle) * distance;
      
      // Random duration for more natural movement
      const duration = 15000 + Math.random() * 10000;
      
      // Create animation sequence
      Animated.sequence([
        // Delay start based on index
        Animated.delay(index * 200),
        // Start animation
        Animated.parallel([
          // Move particle
          Animated.timing(anim.position, {
            toValue: { x: endX, y: endY },
            duration,
            useNativeDriver: true,
          }),
          // Fade in and out
          Animated.sequence([
            Animated.timing(anim.opacity, {
              toValue: isAlarmSoon ? 0.8 : 0.5,
              duration: duration * 0.2,
              useNativeDriver: true,
            }),
            Animated.timing(anim.opacity, {
              toValue: 0,
              duration: duration * 0.8,
              useNativeDriver: true,
            }),
          ]),
          // Scale up and down
          Animated.sequence([
            Animated.timing(anim.scale, {
              toValue: isAlarmSoon ? 1.2 : 0.8,
              duration: duration * 0.3,
              useNativeDriver: true,
            }),
            Animated.timing(anim.scale, {
              toValue: 0,
              duration: duration * 0.7,
              useNativeDriver: true,
            }),
          ]),
          // Rotate
          Animated.timing(anim.rotation, {
            toValue: 1,
            duration,
            useNativeDriver: true,
          }),
        ]),
      ]).start(() => {
        // Restart animation when complete
        if (index === 0) {
          // Only restart from the first particle to avoid too many restarts
          particleAnims.forEach((a, i) => {
            a.position.setValue({ x: 0, y: 0 });
            a.opacity.setValue(0);
            a.scale.setValue(0);
            a.rotation.setValue(0);
          });
        }
      });
    });
    
    // Cleanup animations on unmount
    return () => {
      particleAnims.forEach(anim => {
        anim.position.stopAnimation();
        anim.opacity.stopAnimation();
        anim.scale.stopAnimation();
        anim.rotation.stopAnimation();
      });
    };
  }, [isAlarmSoon]);
  
  return (
    <View style={styles.container}>
      {particleAnims.map((anim, index) => {
        // Interpolate rotation
        const rotate = anim.rotation.interpolate({
          inputRange: [0, 1],
          outputRange: ['0deg', '360deg'],
        });
        
        // Determine particle color based on alarm state and index
        const getParticleColor = () => {
          if (isAlarmSoon) {
            // Alternate between primary and secondary colors for alarm soon
            return index % 3 === 0 
              ? Colors.light.morning.primary 
              : index % 3 === 1
                ? Colors.light.morning.secondary
                : Colors.light.morning.accent;
          } else {
            // Use primary color with varying opacity for normal state
            return index % 2 === 0 
              ? Colors.light.primary 
              : Colors.light.secondary;
          }
        };
        
        return (
          <Animated.View
            key={index}
            style={[
              styles.particle,
              {
                backgroundColor: getParticleColor(),
                opacity: anim.opacity,
                transform: [
                  { translateX: anim.position.x },
                  { translateY: anim.position.y },
                  { scale: anim.scale },
                  { rotate },
                ],
              },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: -1,
  },
  particle: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.light.primary,
  },
});
