import { SleepRecord, SleepAnalysis, SleepRecommendation } from '@/types';

/**
 * Calculate sleep duration in hours from sleep and wake times
 */
export function calculateSleepDuration(sleepTime: string, wakeTime: string): number {
  const sleep = new Date(`2000-01-01 ${sleepTime}`);
  let wake = new Date(`2000-01-01 ${wakeTime}`);
  
  // If wake time is earlier than sleep time, it means next day
  if (wake <= sleep) {
    wake = new Date(`2000-01-02 ${wakeTime}`);
  }
  
  const durationMs = wake.getTime() - sleep.getTime();
  return durationMs / (1000 * 60 * 60); // Convert to hours
}

/**
 * Calculate sleep efficiency based on time in bed vs actual sleep
 * Factors in interruptions and stress level
 */
export function calculateSleepEfficiency(
  sleepDuration: number,
  interruptions: number,
  stressLevel: number
): number {
  // Base efficiency starts at 85%
  let efficiency = 85;
  
  // Reduce efficiency based on interruptions (each interruption reduces by 3-5%)
  const interruptionPenalty = interruptions * (3 + (stressLevel / 10) * 2);
  efficiency -= interruptionPenalty;
  
  // Reduce efficiency based on stress level (high stress = lower efficiency)
  const stressPenalty = (stressLevel - 5) * 2; // Neutral at 5, penalty above
  efficiency -= Math.max(0, stressPenalty);
  
  // Ensure efficiency stays between 40% and 95%
  return Math.max(40, Math.min(95, efficiency));
}

/**
 * Estimate deep sleep percentage based on sleep quality factors
 */
export function calculateDeepSleepPercentage(
  sleepDuration: number,
  interruptions: number,
  stressLevel: number,
  caffeineIntake: number
): number {
  // Optimal deep sleep is 15-20% of total sleep
  let deepSleepPercentage = 18;
  
  // Reduce based on caffeine (each 100mg reduces by 1-2%)
  const caffeinePenalty = (caffeineIntake / 100) * 1.5;
  deepSleepPercentage -= caffeinePenalty;
  
  // Reduce based on stress level
  const stressPenalty = (stressLevel - 5) * 0.8;
  deepSleepPercentage -= Math.max(0, stressPenalty);
  
  // Reduce based on interruptions
  const interruptionPenalty = interruptions * 0.5;
  deepSleepPercentage -= interruptionPenalty;
  
  // If sleep duration is too short or too long, deep sleep suffers
  if (sleepDuration < 6 || sleepDuration > 9) {
    deepSleepPercentage -= 2;
  }
  
  // Ensure percentage stays between 8% and 22%
  return Math.max(8, Math.min(22, deepSleepPercentage));
}

/**
 * Estimate REM sleep percentage based on sleep quality factors
 */
export function calculateREMSleepPercentage(
  sleepDuration: number,
  interruptions: number,
  stressLevel: number,
  phoneUsage: number
): number {
  // Optimal REM sleep is 20-25% of total sleep
  let remSleepPercentage = 22;
  
  // Reduce based on phone usage before bed (blue light affects REM)
  const phoneUsagePenalty = (phoneUsage / 30) * 1.2; // Every 30 minutes reduces by 1.2%
  remSleepPercentage -= phoneUsagePenalty;
  
  // Reduce based on stress level (stress affects REM sleep more than deep sleep)
  const stressPenalty = (stressLevel - 5) * 1.0;
  remSleepPercentage -= Math.max(0, stressPenalty);
  
  // Reduce based on interruptions
  const interruptionPenalty = interruptions * 0.8;
  remSleepPercentage -= interruptionPenalty;
  
  // If sleep duration is too short, REM suffers significantly
  if (sleepDuration < 6) {
    remSleepPercentage -= 3;
  }
  
  // Ensure percentage stays between 12% and 28%
  return Math.max(12, Math.min(28, remSleepPercentage));
}

/**
 * Calculate sleep debt based on duration and recommended sleep (7-9 hours)
 */
export function calculateSleepDebt(sleepDuration: number): number {
  const recommendedSleep = 8; // 8 hours as baseline
  return recommendedSleep - sleepDuration;
}

/**
 * Generate personalized sleep recommendations based on sleep data
 */
export function generateSleepRecommendations(record: SleepRecord, analysis: SleepAnalysis): SleepRecommendation[] {
  const recommendations: SleepRecommendation[] = [];
  
  // Sleep duration recommendations
  if (analysis.sleepDuration < 7) {
    recommendations.push({
      type: 'bedtime',
      message: 'Try going to bed 30-60 minutes earlier to increase your sleep duration.',
      priority: 'high'
    });
  } else if (analysis.sleepDuration > 9) {
    recommendations.push({
      type: 'bedtime',
      message: 'Consider maintaining a consistent sleep schedule. Oversleeping can affect sleep quality.',
      priority: 'medium'
    });
  }
  
  // Caffeine recommendations
  if (record.caffeineIntake > 200) {
    recommendations.push({
      type: 'caffeine',
      message: 'Reduce caffeine intake, especially after 2 PM, to improve deep sleep quality.',
      priority: 'high'
    });
  } else if (record.caffeineIntake > 100) {
    recommendations.push({
      type: 'caffeine',
      message: 'Moderate your caffeine intake in the afternoon for better sleep quality.',
      priority: 'medium'
    });
  }
  
  // Phone usage recommendations
  if (record.phoneUsage > 60) {
    recommendations.push({
      type: 'phone',
      message: 'Limit screen time 1-2 hours before bed to improve REM sleep.',
      priority: 'high'
    });
  } else if (record.phoneUsage > 30) {
    recommendations.push({
      type: 'phone',
      message: 'Consider using blue light filters or reducing screen time before bed.',
      priority: 'medium'
    });
  }
  
  // Stress level recommendations
  if (record.stressLevel > 7) {
    recommendations.push({
      type: 'stress',
      message: 'Try relaxation techniques like meditation or deep breathing before bed.',
      priority: 'high'
    });
  } else if (record.stressLevel > 5) {
    recommendations.push({
      type: 'stress',
      message: 'Consider a calming bedtime routine to help reduce stress levels.',
      priority: 'medium'
    });
  }
  
  // Sleep efficiency recommendations
  if (analysis.sleepEfficiency < 70) {
    recommendations.push({
      type: 'environment',
      message: 'Optimize your sleep environment: cool temperature, dark room, comfortable bedding.',
      priority: 'high'
    });
  }
  
  // Sleep debt recommendations
  if (analysis.sleepDebt > 2) {
    recommendations.push({
      type: 'bedtime',
      message: 'You have significant sleep debt. Consider going to bed earlier or napping (max 20 minutes).',
      priority: 'high'
    });
  }
  
  return recommendations;
}

/**
 * Complete sleep analysis from sleep record
 */
export function analyzeSleep(record: SleepRecord): SleepAnalysis {
  const sleepDuration = calculateSleepDuration(record.sleepTime, record.wakeTime);
  const sleepEfficiency = calculateSleepEfficiency(sleepDuration, record.interruptions, record.stressLevel);
  const deepSleepPercentage = calculateDeepSleepPercentage(
    sleepDuration,
    record.interruptions,
    record.stressLevel,
    record.caffeineIntake
  );
  const remSleepPercentage = calculateREMSleepPercentage(
    sleepDuration,
    record.interruptions,
    record.stressLevel,
    record.phoneUsage
  );
  const sleepDebt = calculateSleepDebt(sleepDuration);
  
  return {
    sleepDuration,
    sleepEfficiency,
    deepSleepPercentage,
    remSleepPercentage,
    sleepDebt,
  };
}
