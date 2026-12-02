import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge } from '../../src/components/Badge';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { serviceScreenStyles as s } from '../../src/theme/serviceScreenStyles';

const HABITS = [
  { id: 'hydration', title: 'Daily Hydration Goal', subtitle: 'Stay steadily hydrated today' },
  { id: 'movement', title: '20-Min Mindful Walk', subtitle: 'Light movement for heart health' },
  { id: 'sleep', title: 'Restorative Sleep Wind-Down', subtitle: 'Consistent evening bedtime routine' },
];

export default function WellnessScreen() {
  const [completedIds, setCompletedIds] = useState<string[]>([]);

  function toggleHabit(id: string) {
    setCompletedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  return (
    <SafeAreaView style={s.safeArea} edges={['top']}>
      <ScreenHeader
        title="Wellness & Rewards"
        subtitle="Healthy everyday habits and preventive milestones — always free worldwide."
        badgeLabel={`${completedIds.length}/${HABITS.length} Done`}
        badgeTone="green"
      />

      <ScrollView contentContainerStyle={s.content}>
        {HABITS.map((habit) => {
          const done = completedIds.includes(habit.id);
          return (
            <Card key={habit.id} surface={done ? 'lightBlue' : 'white'} style={s.cardGap}>
              <View style={s.rowBetween}>
                <Text style={s.itemTitle}>{habit.title}</Text>
                <Badge
                  label={done ? 'Completed' : 'Pending'}
                  tone={done ? 'green' : 'cyan'}
                />
              </View>
              <Text style={s.bodyText}>{habit.subtitle}</Text>
              <Button
                label={done ? 'Mark Incomplete' : 'Complete Today'}
                variant={done ? 'outline' : 'green'}
                onPress={() => toggleHabit(habit.id)}
              />
            </Card>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}
