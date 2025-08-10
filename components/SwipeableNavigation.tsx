import React, { useState, useRef, useCallback, useMemo } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  Animated,
  PanResponder,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Colors from '@/constants/colors';

const { width: screenWidth } = Dimensions.get('window');

interface SwipeableNavigationProps {
  pages: {
    name: string;
    component: React.ComponentType;
  }[];
  initialPage?: number;
}

const SwipeableNavigation = React.memo(({ pages, initialPage = 0 }: SwipeableNavigationProps) => {
  const insets = useSafeAreaInsets();
  const [currentIndex, setCurrentIndex] = useState(initialPage);
  const translateX = useRef(new Animated.Value(-initialPage * screenWidth)).current;
  const isAnimating = useRef(false);

  const animateToIndex = useCallback((newIndex: number) => {
    if (isAnimating.current || newIndex === currentIndex) return;
    
    isAnimating.current = true;
    const targetValue = -newIndex * screenWidth;
    
    Animated.spring(translateX, {
      toValue: targetValue,
      useNativeDriver: true,
      tension: 80,
      friction: 8,
      restDisplacementThreshold: 0.5,
      restSpeedThreshold: 0.5,
    }).start(() => {
      isAnimating.current = false;
    });
    
    setCurrentIndex(newIndex);
  }, [currentIndex, translateX]);

  const panResponder = useMemo(() => 
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) => {
        // Prevent gesture handling if already animating
        if (isAnimating.current) return false;
        
        // Check if this is a horizontal swipe gesture
        const isHorizontalSwipe = Math.abs(gestureState.dx) > 10 && 
                                  Math.abs(gestureState.dy) < 50;
        
        // Don't start gesture if trying to swipe left from first page
        if (currentIndex === 0 && gestureState.dx > 0 && Math.abs(gestureState.dx) > 5) {
          return false;
        }
        
        // Don't start gesture if trying to swipe right from last page
        if (currentIndex === pages.length - 1 && gestureState.dx < 0 && Math.abs(gestureState.dx) > 5) {
          return false;
        }
        
        return isHorizontalSwipe;
      },
      onPanResponderGrant: () => {
        if (isAnimating.current) return;
        translateX.stopAnimation();
      },
      onPanResponderMove: (_, gestureState) => {
        if (isAnimating.current) return;
        
        const currentOffset = -currentIndex * screenWidth;
        let newValue = currentOffset + gestureState.dx;
        
        // Strict boundary protection to prevent white strips
        const maxOffset = 0;
        const minOffset = -(pages.length - 1) * screenWidth;
        
        if (newValue > maxOffset) {
          // At homepage (first page), prevent any movement beyond boundary
          if (currentIndex === 0) {
            newValue = maxOffset;
          } else {
            newValue = maxOffset + (newValue - maxOffset) * 0.3;
          }
        } else if (newValue < minOffset) {
          // At last page, prevent any movement beyond boundary
          if (currentIndex === pages.length - 1) {
            newValue = minOffset;
          } else {
            newValue = minOffset + (newValue - minOffset) * 0.3;
          }
        }
        
        translateX.setValue(newValue);
      },
      onPanResponderRelease: (_, gestureState) => {
        if (isAnimating.current) return;
        
        const threshold = screenWidth * 0.25;
        const velocity = gestureState.vx;
        const isVelocitySignificant = Math.abs(velocity) > 0.3;
        
        let newIndex = currentIndex;

        if ((gestureState.dx < -threshold || (isVelocitySignificant && velocity < -0.3)) && currentIndex < pages.length - 1) {
          newIndex = currentIndex + 1;
        } else if ((gestureState.dx > threshold || (isVelocitySignificant && velocity > 0.3)) && currentIndex > 0) {
          newIndex = currentIndex - 1;
        }

        animateToIndex(newIndex);
      },
    }), [currentIndex, pages.length, animateToIndex, translateX]
  );

  // Memoized page renderer with lazy loading
  const renderPage = useCallback((page: { name: string; component: React.ComponentType }, index: number) => {
    const PageComponent = page.component;
    
    // Only render current page and adjacent pages for better performance
    const shouldRender = Math.abs(index - currentIndex) <= 1;
    
    return (
      <View key={index} style={styles.pageWrapper}>
        {shouldRender ? <PageComponent /> : <View style={styles.placeholderPage} />}
      </View>
    );
  }, [currentIndex]);

  // Memoized dot indicators
  const dotIndicators = useMemo(() => (
    pages.map((_, index) => (
      <Animated.View
        key={index}
        style={[
          styles.dot,
          {
            backgroundColor: index === currentIndex ? Colors.light.primary : '#C7C7CC',
            width: index === currentIndex ? 12 : 8,
            height: index === currentIndex ? 12 : 8,
            borderRadius: index === currentIndex ? 6 : 4,
          }
        ]}
      />
    ))
  ), [currentIndex, pages.length]);

  return (
    <View style={styles.container}>
      <View style={styles.contentContainer} {...panResponder.panHandlers}>
        <Animated.View 
          style={[
            styles.pagesContainer,
            { 
              transform: [{ translateX }], 
              width: screenWidth * pages.length 
            }
          ]}
        >
          {pages.map(renderPage)}
        </Animated.View>
      </View>
      
      {/* Optimized Dot Indicator System */}
      <View style={[styles.dotIndicator, { bottom: 20 + insets.bottom }]}>
        {dotIndicators}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  contentContainer: {
    flex: 1,
  },
  pagesContainer: {
    flex: 1,
    flexDirection: 'row',
  },
  pageWrapper: {
    width: screenWidth,
    flex: 1,
  },
  placeholderPage: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  dotIndicator: {
    position: 'absolute',
    bottom: 20,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
    zIndex: 1000,
  },
  dot: {
    marginHorizontal: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
});

export default SwipeableNavigation;
