import React, {useEffect, useRef} from 'react';
import {Animated, Easing, Image, StatusBar, StyleSheet, Text, View} from 'react-native';

interface SplashScreenProps {
  durationMs?: number;
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({
  durationMs = 5000,
  onFinish,
}) => {
  const containerOpacity = useRef(new Animated.Value(1)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.75)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const taglineTranslateY = useRef(new Animated.Value(14)).current;
  const progressWidth = useRef(new Animated.Value(0)).current;
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  useEffect(() => {
    const fadeOutDuration = 400;
    const holdTime = Math.max(800, durationMs - fadeOutDuration);

    // 1. Entrance pop-in (like Instagram launch)
    const entranceAnim = Animated.parallel([
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 650,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(logoScale, {
        toValue: 1,
        friction: 6,
        tension: 55,
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.delay(250),
        Animated.parallel([
          Animated.timing(taglineOpacity, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(taglineTranslateY, {
            toValue: 0,
            duration: 500,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
      ]),
    ]);

    // 2. Subtle breathing pulse during hold
    const pulseAnim = Animated.loop(
      Animated.sequence([
        Animated.timing(logoScale, {
          toValue: 1.04,
          duration: 1100,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(logoScale, {
          toValue: 1.0,
          duration: 1100,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );

    // 3. Smooth progress indicator over 5 seconds
    const progressAnim = Animated.timing(progressWidth, {
      toValue: 1,
      duration: holdTime,
      easing: Easing.linear,
      useNativeDriver: false,
    });

    entranceAnim.start(() => {
      pulseAnim.start();
    });
    progressAnim.start();

    const exitTimer = setTimeout(() => {
      pulseAnim.stop();
      Animated.parallel([
        Animated.timing(containerOpacity, {
          toValue: 0,
          duration: fadeOutDuration,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(logoScale, {
          toValue: 1.08,
          duration: fadeOutDuration,
          useNativeDriver: true,
        }),
      ]).start(() => {
        onFinishRef.current();
      });
    }, holdTime);

    return () => {
      clearTimeout(exitTimer);
      entranceAnim.stop();
      pulseAnim.stop();
      progressAnim.stop();
    };
  }, [
    containerOpacity,
    durationMs,
    logoOpacity,
    logoScale,
    progressWidth,
    taglineOpacity,
    taglineTranslateY,
  ]);

  const barInterpolatedWidth = progressWidth.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <Animated.View
      testID="splash-screen"
      style={[styles.container, {opacity: containerOpacity}]}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.centerContent}>
        <Animated.View
          style={{
            opacity: logoOpacity,
            transform: [{scale: logoScale}],
          }}>
          <Image
            source={require('../assets/studyvault-logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        </Animated.View>

        <Animated.Text
          style={[
            styles.tagline,
            {
              opacity: taglineOpacity,
              transform: [{translateY: taglineTranslateY}],
            },
          ]}>
          Course-Wise Smart Study Library
        </Animated.Text>
      </View>

      <View style={styles.bottomFooter}>
        <View style={styles.progressTrack}>
          <Animated.View
            style={[styles.progressFill, {width: barInterpolatedWidth}]}
          />
        </View>
        <Text style={styles.fromLabel}>from</Text>
        <Text style={styles.brandWord}>StudyVault</Text>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: '#FFFFFF',
    zIndex: 999,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 54,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  logo: {
    width: 200,
    height: 145,
  },
  tagline: {
    marginTop: 14,
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
    letterSpacing: 0.4,
  },
  bottomFooter: {
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 64,
  },
  progressTrack: {
    width: 120,
    height: 3.5,
    borderRadius: 2,
    backgroundColor: '#E2E8F0',
    overflow: 'hidden',
    marginBottom: 20,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#F59E0B',
    borderRadius: 2,
  },
  fromLabel: {
    fontSize: 11.5,
    color: '#94A3B8',
    fontWeight: '500',
  },
  brandWord: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#14213D',
    letterSpacing: 0.6,
    marginTop: 2,
  },
});
