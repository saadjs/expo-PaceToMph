import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  useColorScheme,
  TouchableWithoutFeedback,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

type ConversionDirection = 'paceToSpeed' | 'speedToPace';
type SpeedUnit = 'mph' | 'kph';

const KM_PER_MILE = 1.60934;
const DIRECTION_STORAGE_KEY = 'lastConversionDirection';
const UNIT_STORAGE_KEY = 'lastSpeedUnit';

const DIRECTION_TABS: { key: ConversionDirection; label: string }[] = [
  { key: 'paceToSpeed', label: 'Pace → Speed' },
  { key: 'speedToPace', label: 'Speed → Pace' },
];

const formatSpeed = (value: number) => value.toFixed(2);

const formatPace = (minutesPerUnit: number) => {
  if (!Number.isFinite(minutesPerUnit) || minutesPerUnit <= 0) {
    return null;
  }

  const totalSeconds = Math.round(minutesPerUnit * 60);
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

const sanitizeInput = (direction: ConversionDirection, value: string) =>
  direction === 'paceToSpeed' ? value.replace(/[^0-9:.]/g, '') : value.replace(/[^0-9.]/g, '');

const convertPaceBetweenUnits = (paceMinutes: number, from: SpeedUnit, to: SpeedUnit) => {
  if (from === to) {
    return paceMinutes;
  }

  return from === 'mph' && to === 'kph' ? paceMinutes / KM_PER_MILE : paceMinutes * KM_PER_MILE;
};

const convertSpeedBetweenUnits = (speed: number, from: SpeedUnit, to: SpeedUnit) => {
  if (from === to) {
    return speed;
  }

  return from === 'mph' && to === 'kph' ? speed * KM_PER_MILE : speed / KM_PER_MILE;
};

export default function Index() {
  const [direction, setDirection] = useState<ConversionDirection>('paceToSpeed');
  const [unit, setUnit] = useState<SpeedUnit>('mph');
  const [input, setInput] = useState('');
  const [hydrated, setHydrated] = useState(false);
  const colorScheme = useColorScheme();
  const insets = useSafeAreaInsets();

  const theme = useMemo(() => {
    if (colorScheme === 'dark') {
      return {
        background: '#06090F',
        heading: '#F5F7FB',
        muted: '#A6B0C4',
        segmentBackground: 'rgba(255,255,255,0.07)',
        segmentBorder: 'rgba(255,255,255,0.08)',
        tabInactiveText: '#B6C1D8',
        inputValue: '#F5F7FB',
        inputSuffix: '#9AA5BB',
        inputPlaceholder: 'rgba(245,247,251,0.3)',
        underline: '#25DCA0',
        resultText: '#8FA2C2',
        resultValue: '#F5F7FB',
        unitBorder: 'rgba(255,255,255,0.2)',
        unitText: '#C0CBDB',
        unitActiveBorder: '#41F2BA',
        unitActiveText: '#3AF0B1',
        gradient: ['#41F2BA', '#13CF94'],
        shadowColor: 'rgba(0,0,0,0.35)',
      } as const;
    }

    return {
      background: '#F3F6FB',
      heading: '#1B233C',
      muted: '#7C879E',
      segmentBackground: '#E4E9F3',
      segmentBorder: 'rgba(16,21,40,0.05)',
      tabInactiveText: '#7D879E',
      inputValue: '#111827',
      inputSuffix: '#97A0B4',
      inputPlaceholder: '#C4CAD7',
      underline: '#28DDA0',
      resultText: '#8A94A8',
      resultValue: '#1B233C',
      unitBorder: '#D4DAE6',
      unitText: '#828CA4',
      unitActiveBorder: '#33E0A5',
      unitActiveText: '#18B977',
      gradient: ['#60F4C3', '#2ADFA0'],
      shadowColor: 'rgba(14,25,40,0.08)',
    } as const;
  }, [colorScheme]);

  useEffect(() => {
    let mounted = true;

    const loadPreferences = async () => {
      try {
        const [storedDirection, storedUnit] = await Promise.all([
          AsyncStorage.getItem(DIRECTION_STORAGE_KEY),
          AsyncStorage.getItem(UNIT_STORAGE_KEY),
        ]);

        if (mounted) {
          if (
            storedDirection &&
            (['paceToSpeed', 'speedToPace'] as const).includes(
              storedDirection as ConversionDirection,
            )
          ) {
            setDirection(storedDirection as ConversionDirection);
          }
          if (storedUnit && (['mph', 'kph'] as const).includes(storedUnit as SpeedUnit)) {
            setUnit(storedUnit as SpeedUnit);
          }
        }
      } finally {
        if (mounted) {
          setHydrated(true);
        }
      }
    };

    loadPreferences();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    AsyncStorage.setItem(DIRECTION_STORAGE_KEY, direction).catch(() => {});
  }, [direction, hydrated]);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    AsyncStorage.setItem(UNIT_STORAGE_KEY, unit).catch(() => {});
  }, [unit, hydrated]);

  const handleDirectionChange = useCallback(
    (next: ConversionDirection) => {
      if (next === direction) {
        return;
      }

      Keyboard.dismiss();
      setDirection(next);
      setInput('');
    },
    [direction],
  );

  const handleUnitChange = useCallback(
    (next: SpeedUnit) => {
      if (next === unit) {
        return;
      }

      setUnit(next);
      setInput((previous) => {
        const trimmed = previous.trim();

        if (!trimmed) {
          return '';
        }

        if (direction === 'paceToSpeed') {
          const paceMinutes = parsePace(trimmed);
          if (!paceMinutes || paceMinutes <= 0) {
            return '';
          }

          const converted = convertPaceBetweenUnits(paceMinutes, unit, next);
          const formatted = formatPace(converted);
          return formatted ? formatted : '';
        }

        const speedValue = parseNumber(trimmed);
        if (!speedValue || speedValue <= 0) {
          return '';
        }

        const converted = convertSpeedBetweenUnits(speedValue, unit, next);
        return formatSpeed(converted);
      });
    },
    [direction, unit],
  );

  const handleInputChange = useCallback(
    (value: string) => {
      setInput(sanitizeInput(direction, value));
    },
    [direction],
  );

  const placeholder = useMemo(() => {
    if (direction === 'paceToSpeed') {
      return 'mm:ss';
    }

    return unit === 'mph' ? '10.00' : '16.00';
  }, [direction, unit]);

  const inputSuffix = useMemo(() => {
    if (direction === 'paceToSpeed') {
      return unit === 'mph' ? '/mi' : '/km';
    }

    return unit === 'mph' ? 'MPH' : 'KM/H';
  }, [direction, unit]);

  const resultSuffix = useMemo(() => {
    if (direction === 'paceToSpeed') {
      return unit === 'mph' ? 'MPH' : 'KM/H';
    }

    return unit === 'mph' ? '/mi' : '/km';
  }, [direction, unit]);

  const directionLabel = useMemo(() => {
    return direction === 'paceToSpeed' ? 'Pace → Speed' : 'Speed → Pace';
  }, [direction]);

  const helperText = useMemo(() => {
    if (direction === 'paceToSpeed') {
      return `Enter pace ${unit === 'mph' ? 'per mile' : 'per km'} to get speed`;
    }
    return `Enter speed in ${unit.toUpperCase()} to get pace`;
  }, [direction, unit]);

  const computedResult = useMemo(() => {
    const trimmed = input.trim();

    if (!trimmed) {
      return '';
    }

    if (direction === 'paceToSpeed') {
      const paceMinutes = parsePace(trimmed);
      if (!paceMinutes || paceMinutes <= 0) {
        return '';
      }

      const speed = 60 / paceMinutes;
      return formatSpeed(speed);
    }

    const speedValue = parseNumber(trimmed);
    if (!speedValue || speedValue <= 0) {
      return '';
    }

    const paceMinutes = 60 / speedValue;
    const formatted = formatPace(paceMinutes);
    return formatted ?? '';
  }, [direction, input]);

  const bottomSpacing = useMemo(() => {
    return Math.max(insets.bottom, 24) + 12;
  }, [insets.bottom]);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <View style={styles.keyboardAvoider}>
          <View style={[styles.container, { paddingBottom: bottomSpacing }]}>
            <View style={styles.topContent}>
              <View style={styles.headerRow}>
                <View style={[styles.badge, { borderColor: theme.segmentBorder }]}>
                  <Text style={[styles.badgeText, { color: theme.tabInactiveText }]}>
                    {directionLabel}
                  </Text>
                </View>
                <Text style={[styles.helperText, { color: theme.muted }]}>{helperText}</Text>
              </View>

              <View
                style={[
                  styles.card,
                  {
                    backgroundColor: theme.segmentBackground,
                    borderColor: theme.segmentBorder,
                    shadowColor: theme.shadowColor,
                  },
                ]}>
                <View style={styles.inputBlock}>
                  <View style={styles.inputRow}>
                    <TextInput
                      style={[
                        styles.inputField,
                        {
                          color: theme.inputValue,
                        },
                      ]}
                      value={input}
                      onChangeText={handleInputChange}
                      placeholder={placeholder}
                      placeholderTextColor={theme.inputPlaceholder}
                      keyboardType={
                        direction === 'paceToSpeed' ? 'numbers-and-punctuation' : 'decimal-pad'
                      }
                      textAlign="center"
                      autoCapitalize="none"
                      autoCorrect={false}
                      returnKeyType="done"
                      keyboardAppearance={colorScheme === 'dark' ? 'dark' : 'light'}
                      maxLength={12}
                    />
                    <Text
                      style={[
                        styles.inputSuffix,
                        {
                          color: theme.inputSuffix,
                        },
                      ]}>
                      {inputSuffix}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.inputUnderline,
                      {
                        backgroundColor: theme.underline,
                      },
                    ]}
                  />
                </View>

                <View style={styles.resultBlock}>
                  <Text
                    style={[
                      styles.resultValue,
                      {
                        color: computedResult ? theme.resultValue : theme.resultText,
                      },
                    ]}>
                    {computedResult || '–'}
                  </Text>
                  <Text
                    style={[
                      styles.resultSuffix,
                      {
                        color: theme.resultText,
                      },
                    ]}>
                    {resultSuffix}
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.bottomControls}>
              <View
                style={[
                  styles.controlPanel,
                  {
                    backgroundColor: theme.segmentBackground,
                    borderColor: theme.segmentBorder,
                    shadowColor: theme.shadowColor,
                  },
                ]}>
                <View style={styles.panelHeader}>
                  <Text style={[styles.panelLabel, { color: theme.muted }]}>Conversion</Text>
                  <Text style={[styles.panelLabel, { color: theme.muted }]}>Units</Text>
                </View>
                <View style={styles.panelRows}>
                  <View style={[styles.segmentWrapper, { shadowColor: theme.shadowColor }]}>
                    {DIRECTION_TABS.map(({ key, label }) => {
                      const isActive = direction === key;
                      return (
                        <Pressable
                          key={key}
                          onPress={() => handleDirectionChange(key)}
                          style={[styles.segmentButton, isActive && styles.segmentButtonActive]}>
                          {isActive ? (
                            <LinearGradient
                              colors={theme.gradient}
                              start={{ x: 0, y: 0.5 }}
                              end={{ x: 1, y: 0.5 }}
                              style={styles.segmentGradient}
                            />
                          ) : null}
                          <Text
                            style={[
                              styles.segmentLabel,
                              {
                                color: isActive ? '#0D3A2E' : theme.tabInactiveText,
                              },
                            ]}>
                            {label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>

                  <View style={styles.unitRow}>
                    {(['mph', 'kph'] as const).map((value) => {
                      const isActive = unit === value;
                      return (
                        <Pressable
                          key={value}
                          onPress={() => handleUnitChange(value)}
                          style={[
                            styles.unitButton,
                            {
                              borderColor: isActive ? theme.unitActiveBorder : theme.unitBorder,
                            },
                          ]}>
                          <Text
                            style={[
                              styles.unitLabel,
                              {
                                color: isActive ? theme.unitActiveText : theme.unitText,
                              },
                            ]}>
                            {value.toUpperCase()}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              </View>
            </View>
          </View>
        </View>
      </TouchableWithoutFeedback>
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
    paddingHorizontal: 28,
    paddingTop: 32,
    gap: 28,
  },
  topContent: {
    flex: 1,
    alignItems: 'center',
    gap: 20,
    justifyContent: 'flex-start',
  },
  headerRow: {
    width: '100%',
    gap: 10,
    alignItems: 'flex-start',
  },
  badge: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  badgeText: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  helperText: {
    fontSize: 14,
    fontWeight: '500',
    letterSpacing: 0.2,
  },
  card: {
    width: '100%',
    borderRadius: 24,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingVertical: 24,
    gap: 20,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 1,
    shadowRadius: 30,
  },
  segmentWrapper: {
    flexDirection: 'row',
    borderRadius: 28,
    borderWidth: 1,
    padding: 6,
    gap: 6,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 18,
  },
  segmentButton: {
    flex: 1,
    borderRadius: 22,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  segmentButtonActive: {
    elevation: 2,
  },
  segmentGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  segmentLabel: {
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  inputBlock: {
    width: '100%',
    alignItems: 'center',
    gap: 12,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    gap: 8,
  },
  inputField: {
    fontSize: 64,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    padding: 0,
    minWidth: 140,
  },
  inputSuffix: {
    fontSize: 32,
    fontWeight: '600',
  },
  inputUnderline: {
    width: '70%',
    height: 2,
    borderRadius: 999,
  },
  resultBlock: {
    alignItems: 'center',
    gap: 6,
  },
  resultValue: {
    fontSize: 54,
    fontWeight: '700',
    letterSpacing: -0.5,
    fontVariant: ['tabular-nums'],
  },
  resultSuffix: {
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: 2,
  },
  bottomControls: {
    gap: 14,
    paddingTop: 4,
  },
  controlPanel: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 14,
    gap: 12,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 1,
    shadowRadius: 26,
  },
  panelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  panelLabel: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  panelRows: {
    gap: 12,
  },
  unitRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
  },
  unitButton: {
    paddingHorizontal: 36,
    paddingVertical: 16,
    borderRadius: 999,
    borderWidth: 2,
  },
  unitLabel: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
});
