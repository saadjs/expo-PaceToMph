import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  useColorScheme,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

type ConversionMode = 'paceToMph' | 'mphToPace' | 'paceToKph' | 'kphToPace';

type ModeConfig = {
  label: string;
  placeholder: string;
  suffix: string;
  keyboard: 'decimal-pad' | 'numbers-and-punctuation';
  acceptsPace: boolean;
  outputsPace: boolean;
};

const KM_PER_MILE = 1.60934;
const MODE_STORAGE_KEY = 'lastConversionMode';

const MODE_CONFIG: Record<ConversionMode, ModeConfig> = {
  paceToMph: {
    label: 'Pace → MPH',
    placeholder: 'mm:ss',
    suffix: 'mph',
    keyboard: 'numbers-and-punctuation',
    acceptsPace: true,
    outputsPace: false,
  },
  mphToPace: {
    label: 'MPH → Pace',
    placeholder: 'mph',
    suffix: '/mi',
    keyboard: 'decimal-pad',
    acceptsPace: false,
    outputsPace: true,
  },
  paceToKph: {
    label: 'Pace → KM/H',
    placeholder: 'mm:ss',
    suffix: 'km/h',
    keyboard: 'numbers-and-punctuation',
    acceptsPace: true,
    outputsPace: false,
  },
  kphToPace: {
    label: 'KM/H → Pace',
    placeholder: 'km/h',
    suffix: '/mi',
    keyboard: 'decimal-pad',
    acceptsPace: false,
    outputsPace: true,
  },
};

const MODE_KEYS = Object.keys(MODE_CONFIG) as ConversionMode[];

const formatNumber = (value: number) =>
  value
    .toFixed(2)
    .replace(/\.00$/, '')
    .replace(/(\.\d)0$/, '$1');

const formatPace = (minutesPerMile: number) => {
  if (!Number.isFinite(minutesPerMile) || minutesPerMile <= 0) {
    return null;
  }

  const totalSeconds = Math.round(minutesPerMile * 60);
  let minutes = Math.floor(totalSeconds / 60);
  let seconds = totalSeconds - minutes * 60;

  if (seconds === 60) {
    minutes += 1;
    seconds = 0;
  }

  return `${minutes}:${String(seconds).padStart(2, '0')}`;
};

const parseNumber = (value: string) => {
  const normalized = value.trim().replace(/[^0-9.]/g, '');
  if (!normalized) {
    return null;
  }

  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
};

const parsePace = (value: string) => {
  const normalized = value.trim().replace(/[^0-9:.]/g, '');

  if (!normalized) {
    return null;
  }

  const segments = normalized.split(':');

  if (segments.length === 1) {
    const decimal = Number(segments[0]);
    return Number.isFinite(decimal) ? decimal : null;
  }

  if (segments.length === 2) {
    const [minutesPart, secondsPart] = segments;
    if (!minutesPart || !secondsPart) {
      return null;
    }

    const minutes = Number(minutesPart);
    const seconds = Number(secondsPart);

    if (!Number.isFinite(minutes) || !Number.isFinite(seconds)) {
      return null;
    }

    return minutes + seconds / 60;
  }

  return null;
};

const sanitizeInput = (mode: ConversionMode, value: string) =>
  mode === 'paceToMph' || mode === 'paceToKph'
    ? value.replace(/[^0-9:.]/g, '')
    : value.replace(/[^0-9.]/g, '');

const splitLabel = (label: string): [string, string] => {
  const parts = label
    .split('→')
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length >= 2) {
    return [parts[0], parts[1]];
  }

  if (parts.length === 1) {
    return [parts[0], parts[0]];
  }

  return [label, label];
};

export default function Index() {
  const [mode, setMode] = useState<ConversionMode>('paceToMph');
  const [input, setInput] = useState('');
  const [hydrated, setHydrated] = useState(false);
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const colorScheme = useColorScheme();
  const { fontScale: rawFontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const fontScale = rawFontScale || 1;

  const theme = useMemo(() => {
    if (colorScheme === 'dark') {
      return {
        background: '#050505',
        card: 'rgba(255,255,255,0.04)',
        cardActive: 'rgba(255,255,255,0.12)',
        border: 'rgba(255,255,255,0.12)',
        borderActive: 'rgba(255,255,255,0.7)',
        text: '#f7f7f7',
        placeholder: 'rgba(255,255,255,0.2)',
        result: '#ffffff',
      } as const;
    }

    return {
      background: '#f6f6f6',
      card: 'rgba(0,0,0,0.04)',
      cardActive: 'rgba(0,0,0,0.08)',
      border: 'rgba(0,0,0,0.1)',
      borderActive: 'rgba(0,0,0,0.4)',
      text: '#111111',
      placeholder: 'rgba(0,0,0,0.35)',
      result: '#111111',
    } as const;
  }, [colorScheme]);

  const scaledTypography = useMemo(
    () => ({
      modeLabelSize: 18 * fontScale,
      modeLabelSpacing: 0.6 * fontScale,
      inputSize: 56 * fontScale,
      resultSize: 72 * fontScale,
      resultSpacing: -0.5 * fontScale,
    }),
    [fontScale],
  );

  useEffect(() => {
    let mounted = true;

    const loadMode = async () => {
      try {
        const stored = await AsyncStorage.getItem(MODE_STORAGE_KEY);
        if (mounted && stored && MODE_KEYS.includes(stored as ConversionMode)) {
          setMode(stored as ConversionMode);
        }
      } finally {
        if (mounted) {
          setHydrated(true);
        }
      }
    };

    loadMode();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    AsyncStorage.setItem(MODE_STORAGE_KEY, mode).catch(() => {});
  }, [mode, hydrated]);

  useEffect(() => {
    setInput((previous) => sanitizeInput(mode, previous));
  }, [mode]);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSubscription = Keyboard.addListener(showEvent, () => setKeyboardVisible(true));
    const hideSubscription = Keyboard.addListener(hideEvent, () => setKeyboardVisible(false));

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  const handleInputChange = useCallback(
    (value: string) => {
      setInput(sanitizeInput(mode, value));
    },
    [mode],
  );

  const computedResult = useMemo(() => {
    const trimmed = input.trim();

    if (!trimmed) {
      return '';
    }

    const config = MODE_CONFIG[mode];

    if (config.acceptsPace) {
      const paceMinutes = parsePace(trimmed);

      if (!paceMinutes || paceMinutes <= 0) {
        return '';
      }

      if (mode === 'paceToMph') {
        const mph = 60 / paceMinutes;
        return `${formatNumber(mph)}${config.suffix}`;
      }

      const mph = 60 / paceMinutes;
      const kph = mph * KM_PER_MILE;
      return `${formatNumber(kph)}${config.suffix}`;
    }

    const speed = parseNumber(trimmed);

    if (!speed || speed <= 0) {
      return '';
    }

    if (mode === 'mphToPace') {
      const pace = formatPace(60 / speed);
      return pace ? `${pace}${MODE_CONFIG.mphToPace.suffix}` : '';
    }

    const mph = speed / KM_PER_MILE;
    const pace = formatPace(60 / mph);
    return pace ? `${pace}${MODE_CONFIG.kphToPace.suffix}` : '';
  }, [input, mode]);

  const { placeholder, keyboard } = MODE_CONFIG[mode];
  const bottomInset = Math.max(insets.bottom, 16);
  const keyboardAccessoryOffset = keyboardVisible && Platform.OS === 'ios' ? 28 : 0;
  const selectorBottomMargin = bottomInset + 12 + keyboardAccessoryOffset;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoider}
        behavior={Platform.select({ ios: 'padding', android: 'height' })}
        keyboardVerticalOffset={bottomInset}>
        <View
          style={[
            styles.container,
            {
              backgroundColor: theme.background,
              paddingBottom: bottomInset,
            },
          ]}>
          <View style={styles.topContent}>
            <Text
              allowFontScaling
              style={[
                styles.resultText,
                {
                  color: theme.result,
                  fontSize: scaledTypography.resultSize,
                  letterSpacing: scaledTypography.resultSpacing,
                },
              ]}>
              {computedResult || '–'}
            </Text>

            <TextInput
              allowFontScaling
              style={[
                styles.input,
                {
                  borderColor: theme.border,
                  color: theme.text,
                  fontSize: scaledTypography.inputSize,
                },
              ]}
              value={input}
              onChangeText={handleInputChange}
              placeholder={placeholder}
              placeholderTextColor={theme.placeholder}
              keyboardType={keyboard}
              textAlign="center"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="done"
              blurOnSubmit
              maxLength={12}
            />
          </View>

          <View
            style={[
              styles.selectorContainer,
              {
                borderColor: theme.border,
                backgroundColor: theme.card,
                marginBottom: selectorBottomMargin,
              },
            ]}>
            <View style={styles.modeGrid}>
              {MODE_KEYS.map((key) => {
                const isActive = key === mode;
                const config = MODE_CONFIG[key];
                const [labelTop, labelBottom] = splitLabel(config.label);

                return (
                  <Pressable
                    key={key}
                    style={[
                      styles.modeButton,
                      {
                        borderColor: theme.border,
                        backgroundColor: theme.card,
                      },
                      isActive && {
                        borderColor: theme.borderActive,
                        backgroundColor: theme.cardActive,
                      },
                    ]}
                    onPress={() => setMode(key)}>
                    <View style={styles.modeLabelWrapper}>
                      <Text
                        allowFontScaling
                        style={[
                          styles.modeLabel,
                          {
                            color: theme.text,
                            fontSize: scaledTypography.modeLabelSize,
                            letterSpacing: scaledTypography.modeLabelSpacing,
                          },
                        ]}>
                        {labelTop}
                      </Text>
                      <Text
                        allowFontScaling
                        style={[
                          styles.modeLabelArrow,
                          {
                            color: theme.text,
                            fontSize: scaledTypography.modeLabelSize * 0.9,
                          },
                        ]}>
                        {'→'}
                      </Text>
                      <Text
                        allowFontScaling
                        style={[
                          styles.modeLabel,
                          {
                            color: theme.text,
                            fontSize: scaledTypography.modeLabelSize,
                            letterSpacing: scaledTypography.modeLabelSpacing,
                          },
                        ]}>
                        {labelBottom}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  keyboardAvoider: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 32,
    justifyContent: 'space-between',
  },
  topContent: {
    alignItems: 'center',
    gap: 32,
  },
  modeGrid: {
    flexDirection: 'row',
    flexWrap: 'nowrap',
    gap: 12,
  },
  modeButton: {
    flex: 1,
    minWidth: 0,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    paddingHorizontal: 12,
  },
  modeLabelWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeLabel: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
  modeLabelArrow: {
    marginVertical: 2,
    fontWeight: '500',
  },
  input: {
    width: '100%',
    borderBottomWidth: 1,
    paddingBottom: 14,
    fontSize: 56,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
  },
  resultText: {
    fontSize: 72,
    fontWeight: '700',
    textAlign: 'center',
  },
  selectorContainer: {
    borderWidth: 1,
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 16,
    gap: 16,
  },
});
