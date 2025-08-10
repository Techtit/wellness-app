import React, { useRef, useEffect } from 'react';
import { View, Animated, StyleSheet } from 'react-native';

interface AnimatedWaterBottleProps {
  waterLevel: number; // 0-8 glasses
  onAnimationComplete?: () => void;
  shouldAnimateBubbles?: boolean;
}

export default function AnimatedWaterBottle({ 
  waterLevel, 
  onAnimationComplete,
  shouldAnimateBubbles = false 
}: AnimatedWaterBottleProps) {
  const waterScaleAnim = useRef(new Animated.Value(0)).current;
  const bubble1Anim = useRef(new Animated.Value(0)).current;
  const bubble2Anim = useRef(new Animated.Value(0)).current;
  const bubble3Anim = useRef(new Animated.Value(0)).current;
  const bubble4Anim = useRef(new Animated.Value(0)).current;
  
  const bubble1OpacityAnim = useRef(new Animated.Value(0)).current;
  const bubble2OpacityAnim = useRef(new Animated.Value(0)).current;
  const bubble3OpacityAnim = useRef(new Animated.Value(0)).current;
  const bubble4OpacityAnim = useRef(new Animated.Value(0)).current;
  
  const bubble1ScaleAnim = useRef(new Animated.Value(0.3)).current;
  const bubble2ScaleAnim = useRef(new Animated.Value(0.3)).current;
  const bubble3ScaleAnim = useRef(new Animated.Value(0.3)).current;
  const bubble4ScaleAnim = useRef(new Animated.Value(0.3)).current;

  // Animate water level
  useEffect(() => {
    const targetScale = Math.min(waterLevel / 8, 1);
    
    Animated.timing(waterScaleAnim, {
      toValue: targetScale,
      duration: 800,
      useNativeDriver: true,
    }).start(() => {
      if (onAnimationComplete) {
        onAnimationComplete();
      }
    });
  }, [waterLevel]);

  // Animate bubbles when water is added
  useEffect(() => {
    if (shouldAnimateBubbles && waterLevel > 0) {
      animateBubbles();
    }
  }, [shouldAnimateBubbles]);

  const animateBubbles = () => {
    // Reset all bubble animations
    [bubble1Anim, bubble2Anim, bubble3Anim, bubble4Anim].forEach(anim => anim.setValue(0));
    [bubble1OpacityAnim, bubble2OpacityAnim, bubble3OpacityAnim, bubble4OpacityAnim].forEach(anim => anim.setValue(0));
    [bubble1ScaleAnim, bubble2ScaleAnim, bubble3ScaleAnim, bubble4ScaleAnim].forEach(anim => anim.setValue(0.3));

    // Animate bubbles with staggered timing
    const bubbles = [
      { pos: bubble1Anim, opacity: bubble1OpacityAnim, scale: bubble1ScaleAnim, delay: 0 },
      { pos: bubble2Anim, opacity: bubble2OpacityAnim, scale: bubble2ScaleAnim, delay: 200 },
      { pos: bubble3Anim, opacity: bubble3OpacityAnim, scale: bubble3ScaleAnim, delay: 400 },
      { pos: bubble4Anim, opacity: bubble4OpacityAnim, scale: bubble4ScaleAnim, delay: 600 },
    ];

    bubbles.forEach(({ pos, opacity, scale, delay }) => {
      setTimeout(() => {
        // Start bubble animation
        Animated.parallel([
          // Rise animation
          Animated.timing(pos, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: true,
          }),
          // Opacity animation (fade in then out)
          Animated.sequence([
            Animated.timing(opacity, {
              toValue: 0.8,
              duration: 300,
              useNativeDriver: true,
            }),
            Animated.delay(900),
            Animated.timing(opacity, {
              toValue: 0,
              duration: 300,
              useNativeDriver: true,
            }),
          ]),
          // Scale animation (grow then shrink)
          Animated.sequence([
            Animated.timing(scale, {
              toValue: 1,
              duration: 400,
              useNativeDriver: true,
            }),
            Animated.delay(700),
            Animated.timing(scale, {
              toValue: 0.3,
              duration: 400,
              useNativeDriver: true,
            }),
          ]),
        ]).start();
      }, delay);
    });
  };

  return (
    <View style={styles.container}>
      {/* Simple bottle shape using Views */}
      <View style={styles.bottleOutline}>
        {/* Bottle cap */}
        <View style={styles.bottleCap} />
        
        {/* Bottle neck */}
        <View style={styles.bottleNeck} />
        
        {/* Bottle body */}
        <View style={styles.bottleBody}>
          {/* Water fill */}
          <Animated.View 
            style={[
              styles.waterFill,
              {
                transform: [
                  { scaleY: waterScaleAnim },
                ],
              }
            ]} 
          />
          
          {/* Animated bubbles */}
          {shouldAnimateBubbles && waterLevel > 0 && (
            <>              <Animated.View
                style={[
                  styles.bubble,
                  {
                    left: 5,
                    bottom: 5,
                    transform: [
                      { translateY: bubble1Anim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, -40],
                      })},
                      { scale: bubble1ScaleAnim }
                    ],
                    opacity: bubble1OpacityAnim,
                  }
                ]}
              />
              <Animated.View
                style={[
                  styles.bubble,
                  {
                    left: 12,
                    bottom: 8,
                    transform: [
                      { translateY: bubble2Anim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, -45],
                      })},
                      { scale: bubble2ScaleAnim }
                    ],
                    opacity: bubble2OpacityAnim,
                  }
                ]}
              />
              <Animated.View
                style={[
                  styles.bubble,
                  {
                    left: 18,
                    bottom: 3,
                    transform: [
                      { translateY: bubble3Anim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, -38],
                      })},
                      { scale: bubble3ScaleAnim }
                    ],
                    opacity: bubble3OpacityAnim,
                  }
                ]}
              />
              <Animated.View
                style={[
                  styles.bubble,
                  {
                    left: 8,
                    bottom: 12,
                    transform: [
                      { translateY: bubble4Anim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, -42],
                      })},
                      { scale: bubble4ScaleAnim }
                    ],
                    opacity: bubble4OpacityAnim,
                  }
                ]}
              />
            </>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 40,
    height: 100,
    position: 'relative',
  },
  bottleOutline: {
    width: '100%',
    height: '100%',
    position: 'relative',
  },
  bottleCap: {
    position: 'absolute',
    top: 0,
    left: '30%',
    width: '40%',
    height: 10,
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#000000',
    borderRadius: 3,
  },
  bottleNeck: {
    position: 'absolute',
    top: 10,
    left: '35%',
    width: '30%',
    height: 10,
    backgroundColor: 'transparent',
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderColor: '#000000',
  },
  bottleBody: {
    position: 'absolute',
    top: 20,
    left: '15%',
    width: '70%',
    height: 75,
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#000000',
    borderRadius: 12,
    overflow: 'hidden',
  },
  waterFill: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '100%',
    backgroundColor: '#4A90E2',
    opacity: 0.7,
    transformOrigin: 'bottom',
  },
  bubble: {
    position: 'absolute',
    width: 6,
    height: 6,
    backgroundColor: 'white',
    borderRadius: 3,
    opacity: 0.8,
  },
});
