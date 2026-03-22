import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, FadeInRight } from 'react-native-reanimated';
import Colors from '../../constants/Colors';

/**
 * AI Insights Card — Shows risk score, predictions, and recommendations
 * Used on student/faculty dashboards
 */
export default function AIInsightsCard({ apiService, style }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCopilot();
  }, []);

  const loadCopilot = async () => {
    try {
      const response = await apiService.get('/ai/copilot');
      if (response.data?.success) {
        setData(response.data.copilot);
      }
    } catch (err) {
      console.log('AI Copilot load error:', err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.card, style]}>
        <ActivityIndicator color={Colors.primary.main} />
      </View>
    );
  }

  if (!data) return null;

  const status = data.status || {};

  return (
    <Animated.View entering={FadeInDown.delay(200).duration(600)} style={[styles.card, style]}>
      <LinearGradient
        colors={['rgba(99, 102, 241, 0.1)', 'rgba(139, 92, 246, 0.05)']}
        style={styles.gradient}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerIcon}>🤖</Text>
          <View>
            <Text style={styles.headerTitle}>AI Copilot</Text>
            <Text style={styles.headerSubtitle}>Your attendance advisor</Text>
          </View>
        </View>

        {/* Risk Score */}
        <Animated.View entering={FadeInRight.delay(400).duration(500)} style={styles.scoreRow}>
          <View style={styles.scoreCircle}>
            <Text style={[styles.scoreValue, { color: status.color || Colors.primary.main }]}>
              {data.riskScore || 0}
            </Text>
            <Text style={styles.scoreLabel}>RISK</Text>
          </View>

          <View style={styles.statsColumn}>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Attendance</Text>
              <Text style={[styles.statValue, { color: Colors.text.primary }]}>
                {data.currentAttendance || 0}%
              </Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Status</Text>
              <Text style={[styles.statValue, { color: status.color || Colors.info.main }]}>
                {status.emoji} {status.label || 'N/A'}
              </Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Trend</Text>
              <Text style={[styles.statValue, { color: data.trend === 'improving' ? Colors.success.main : data.trend === 'declining' ? Colors.error.main : Colors.text.muted }]}>
                {data.trend === 'improving' ? '📈 Improving' : data.trend === 'declining' ? '📉 Declining' : '➡️ Stable'}
              </Text>
            </View>
          </View>
        </Animated.View>

        {/* Summary */}
        {data.summary && (
          <Animated.View entering={FadeInDown.delay(600).duration(500)}>
            <Text style={styles.summary} numberOfLines={3}>
              {data.summary.split('\n')[0]}
            </Text>
          </Animated.View>
        )}

        {/* Recommendation */}
        {data.topRecommendation && (
          <Animated.View entering={FadeInDown.delay(700).duration(500)} style={styles.recommendation}>
            <Text style={styles.recIcon}>{data.topRecommendation.icon}</Text>
            <Text style={styles.recText} numberOfLines={2}>
              {data.topRecommendation.message}
            </Text>
          </Animated.View>
        )}
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border.primary,
  },
  gradient: {
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  headerIcon: {
    fontSize: 28,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  headerSubtitle: {
    fontSize: 12,
    color: Colors.text.muted,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    marginBottom: 16,
  },
  scoreCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(99, 102, 241, 0.12)',
    borderWidth: 2,
    borderColor: Colors.primary.main,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreValue: {
    fontSize: 22,
    fontWeight: '800',
  },
  scoreLabel: {
    fontSize: 8,
    fontWeight: '600',
    letterSpacing: 1.5,
    color: Colors.text.muted,
    marginTop: -2,
  },
  statsColumn: {
    flex: 1,
    gap: 8,
  },
  statItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    color: Colors.text.muted,
  },
  statValue: {
    fontSize: 13,
    fontWeight: '600',
  },
  summary: {
    fontSize: 13,
    color: Colors.text.secondary,
    lineHeight: 20,
    marginBottom: 12,
  },
  recommendation: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: Colors.border.primary,
  },
  recIcon: {
    fontSize: 18,
  },
  recText: {
    flex: 1,
    fontSize: 12,
    color: Colors.text.secondary,
    lineHeight: 18,
  },
});
