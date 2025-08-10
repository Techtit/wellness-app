# GlassNavigationBar - Implementation Guide

## Overview
The `GlassNavigationBar` component provides a liquid glass navigation bar with perfect transparency and iOS-26 style frosted glass effects. It features three tabs (Home, Wellness, Profile) with smooth blur effects and minimal drop shadows.

## Key Features

### ✨ Liquid Glass Effect
- **expo-blur** with high intensity (iOS: 95, Android: 80)
- `reducedTransparencyFallbackColor="transparent"` for Android transparency
- Subtle white overlay (`rgba(255, 255, 255, 0.1)`) for enhanced iOS-26 effect
- No opaque white backplate - completely transparent background

### 🎯 Perfect Icons & Typography
- **Ionicons**: `home-outline`, `heart-outline`, `person-outline`
- Semi-transparent white colors: `#FFFFFFCC` (inactive), `#FFFFFFFF` (active)
- Dynamic font weights: 400 (inactive) → 600 (active)
- Haptic feedback on tab changes

### 🌟 Advanced Styling
- **Border radius**: 30px for rounded corners
- **Tight padding**: Minimal spacing for seamless background blending
- **Platform-specific shadows**:
  - **iOS**: `shadowOpacity: 0.15`, `shadowRadius: 12`
  - **Android**: `elevation: 8`
- **Icon shadows**: Additional floating effect with subtle shadows

## Implementation

### Basic Integration

Replace your existing navigation in `_layout.tsx`:

```tsx
import React, { useState } from 'react';
import { View } from 'react-native';
import GlassNavigationBar from '@/components/GlassNavigationBar';

export default function TabsLayout() {
  const [currentIndex, setCurrentIndex] = useState(0);

  const pages = [
    { name: 'Home', component: HomeScreen },
    { name: 'Wellness', component: WellnessScreen },
    { name: 'Profile', component: ProfileScreen },
  ];

  const renderCurrentScreen = () => {
    const CurrentComponent = pages[currentIndex].component;
    return <CurrentComponent />;
  };

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1 }}>
        {renderCurrentScreen()}
      </View>
      <GlassNavigationBar
        currentIndex={currentIndex}
        onTabPress={setCurrentIndex}
      />
    </View>
  );
}
```

### Advanced Integration with Animations

For smooth transitions between screens:

```tsx
import React, { useState } from 'react';
import { View, Animated } from 'react-native';
import GlassNavigationBar from '@/components/GlassNavigationBar';

export default function AnimatedTabsLayout() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const handleTabPress = (newIndex: number) => {
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();
    
    setCurrentIndex(newIndex);
  };

  return (
    <View style={{ flex: 1 }}>
      <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
        {renderCurrentScreen()}
      </Animated.View>
      <GlassNavigationBar
        currentIndex={currentIndex}
        onTabPress={handleTabPress}
      />
    </View>
  );
}
```

## Platform-Specific Optimizations

### iOS-26 "Frosted Glass" Perfection

**Blur Settings:**
```tsx
intensity={95} // Higher intensity for better frosting
tint="light"   // Light tint for iOS-26 appearance
```

**Shadow Configuration:**
```tsx
shadowColor: '#000000',
shadowOffset: { width: 0, height: 4 },
shadowOpacity: 0.15,        // Subtle but visible
shadowRadius: 12,           // Soft, diffused shadow
```

**Background Enhancement:**
```tsx
backgroundColor: 'rgba(255, 255, 255, 0.1)' // Subtle white overlay
```

### Android Optimization

**Blur Fallback:**
```tsx
intensity={80} // Slightly lower for Android performance
reducedTransparencyFallbackColor="transparent" // No fallback color
```

**Elevation Shadow:**
```tsx
elevation: 8 // Material Design shadow
```

**Text Shadows:**
```tsx
textShadowColor: 'rgba(0, 0, 0, 0.3)',
textShadowOffset: { width: 0, height: 1 },
textShadowRadius: 2,
```

## Customization Options

### Changing Tab Configuration

Modify the `tabs` array in `GlassNavigationBar.tsx`:

```tsx
const tabs: TabItem[] = [
  { icon: 'home-outline', label: 'Home' },
  { icon: 'heart-outline', label: 'Wellness' },
  { icon: 'person-outline', label: 'Profile' },
  // Add more tabs as needed
];
```

### Adjusting Blur Intensity

For different visual effects:

```tsx
// Subtle blur
intensity={Platform.OS === 'ios' ? 60 : 50}

// Strong blur
intensity={Platform.OS === 'ios' ? 100 : 90}
```

### Customizing Colors

```tsx
// Active state
color: '#FFFFFFFF'     // Pure white
fontWeight: '600'      // Semi-bold

// Inactive state  
color: '#FFFFFFCC'     // 80% white opacity
fontWeight: '400'      // Regular
```

### Modifying Dimensions

```tsx
// Container width
minWidth: screenWidth * 0.7  // 70% of screen width

// Border radius
borderRadius: 30             // Rounded corners

// Padding
paddingHorizontal: 20        // Horizontal spacing
paddingVertical: 12          // Vertical spacing
```

## Required Dependencies

Ensure these packages are installed:

```json
{
  "expo-blur": "~14.1.5",
  "@expo/vector-icons": "^14.1.0",
  "expo-haptics": "~14.1.4",
  "react-native-safe-area-context": "^5.4.0"
}
```

## Performance Considerations

1. **BlurView Performance**: Use appropriate intensity values for each platform
2. **Haptic Feedback**: Only triggers on actual tab changes
3. **Safe Area**: Automatically handles bottom safe area insets
4. **Z-Index**: Set to 1000 to ensure visibility above other components

## Best Practices

1. **Background Compatibility**: Ensure your screen backgrounds work well with the transparent overlay
2. **Content Padding**: Add bottom padding to screen content to prevent overlap
3. **Testing**: Test on both iOS and Android devices for optimal appearance
4. **Accessibility**: The component includes proper touch targets and haptic feedback

## Troubleshooting

### Common Issues

**Blur not appearing on Android:**
- Ensure `reducedTransparencyFallbackColor="transparent"`
- Check Android version compatibility

**Shadow not visible:**
- Adjust `shadowOpacity` and `shadowRadius` values
- Ensure proper contrast with background

**Touch not working:**
- Verify `zIndex` is set correctly
- Check for overlapping components

**Safe area issues:**
- Import and use `useSafeAreaInsets` hook
- Apply insets to container padding
