import React from 'react';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import { Calendar, Clock, MapPin, Users } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

// Mock calendar events - in a real app, this would come from the app store or calendar integration
const CALENDAR_EVENTS = [
  {
    id: '1',
    title: 'Team Meeting',
    startTime: '10:00',
    endTime: '11:00',
    location: 'Conference Room A',
    participants: 5,
    category: 'work',
  },
  {
    id: '2',
    title: 'Lunch with Alex',
    startTime: '12:30',
    endTime: '13:30',
    location: 'Cafe Bistro',
    participants: 2,
    category: 'personal',
  },
  {
    id: '3',
    title: 'Project Review',
    startTime: '15:00',
    endTime: '16:00',
    location: 'Online',
    participants: 3,
    category: 'work',
  },
  {
    id: '4',
    title: 'Gym Session',
    startTime: '18:00',
    endTime: '19:00',
    location: 'Fitness Center',
    participants: 1,
    category: 'health',
  },
];

interface CalendarWidgetProps {
  compact?: boolean;
}

export default function CalendarWidget({ compact = false }: CalendarWidgetProps) {
  // Get today's date
  const today = new Date();
  const formattedDate = today.toLocaleDateString('en-US', { 
    weekday: 'long', 
    month: 'long', 
    day: 'numeric' 
  });
  
  // Get upcoming events
  const upcomingEvents = CALENDAR_EVENTS
    .filter(event => {
      const [hours, minutes] = event.startTime.split(':').map(Number);
      const eventTime = new Date();
      eventTime.setHours(hours, minutes, 0, 0);
      return eventTime >= today;
    })
    .sort((a, b) => {
      const [aHours, aMinutes] = a.startTime.split(':').map(Number);
      const [bHours, bMinutes] = b.startTime.split(':').map(Number);
      return (aHours * 60 + aMinutes) - (bHours * 60 + bMinutes);
    })
    .slice(0, compact ? 2 : 3);
  
  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <LinearGradient
          colors={['#FF9F43', '#FF8A2E']}
          style={styles.compactGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.compactHeader}>
            <Calendar size={16} color="white" />
            <Text style={styles.compactTitle}>Calendar</Text>
          </View>
          
          {upcomingEvents.length > 0 ? (
            <View style={styles.compactEventList}>
              {upcomingEvents.map((event) => (
                <View key={event.id} style={styles.compactEvent}>
                  <Text style={styles.compactTime}>{event.startTime}</Text>
                  <Text 
                    style={styles.compactEventTitle}
                    numberOfLines={1}
                  >
                    {event.title}
                  </Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.compactEmptyText}>No more events today</Text>
          )}
        </LinearGradient>
      </View>
    );
  }
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Calendar size={18} color={Colors.light.primary} />
          <Text style={styles.title}>Calendar</Text>
        </View>
        <Text style={styles.subtitle}>{formattedDate}</Text>
      </View>
      
      {upcomingEvents.length > 0 ? (
        <View style={styles.eventList}>
          {upcomingEvents.map((event) => (
            <View 
              key={event.id} 
              style={[
                styles.eventCard,
                event.category === 'work' && styles.workEvent,
                event.category === 'personal' && styles.personalEvent,
                event.category === 'health' && styles.healthEvent,
              ]}
            >
              <View style={styles.eventTime}>
                <Clock size={14} color={Colors.light.subtext} />
                <Text style={styles.timeText}>
                  {event.startTime} - {event.endTime}
                </Text>
              </View>
              
              <Text style={styles.eventTitle}>{event.title}</Text>
              
              <View style={styles.eventDetails}>
                <View style={styles.detailItem}>
                  <MapPin size={12} color={Colors.light.subtext} />
                  <Text style={styles.detailText}>{event.location}</Text>
                </View>
                
                <View style={styles.detailItem}>
                  <Users size={12} color={Colors.light.subtext} />
                  <Text style={styles.detailText}>
                    {event.participants} {event.participants === 1 ? 'person' : 'people'}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No more events today</Text>
          <Text style={styles.emptySubtext}>Enjoy your free time!</Text>
        </View>
      )}
      
      <Pressable style={styles.addButton}>
        <Text style={styles.addButtonText}>Add Event</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.light.card,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.light.text,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.light.subtext,
  },
  eventList: {
    gap: 12,
    marginBottom: 16,
  },
  eventCard: {
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    padding: 12,
    borderLeftWidth: 3,
    borderLeftColor: Colors.light.primary,
  },
  workEvent: {
    borderLeftColor: '#5B8AF9',
  },
  personalEvent: {
    borderLeftColor: '#FF9F43',
  },
  healthEvent: {
    borderLeftColor: '#2ECC71',
  },
  eventTime: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 8,
  },
  timeText: {
    fontSize: 12,
    fontWeight: '500',
    color: Colors.light.subtext,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 8,
  },
  eventDetails: {
    flexDirection: 'row',
    gap: 12,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  detailText: {
    fontSize: 12,
    color: Colors.light.subtext,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.light.text,
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 14,
    color: Colors.light.subtext,
  },
  addButton: {
    backgroundColor: Colors.light.primary,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
  },
  addButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  
  // Compact styles
  compactContainer: {
    borderRadius: 16,
    overflow: 'hidden',
    height: 120,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  compactGradient: {
    flex: 1,
    padding: 12,
  },
  compactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  compactTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
  },
  compactEventList: {
    gap: 8,
  },
  compactEvent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 8,
    padding: 6,
  },
  compactTime: {
    fontSize: 10,
    fontWeight: '600',
    color: 'white',
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  compactEventTitle: {
    fontSize: 12,
    color: 'white',
    flex: 1,
  },
  compactEmptyText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    marginTop: 16,
  },
});
